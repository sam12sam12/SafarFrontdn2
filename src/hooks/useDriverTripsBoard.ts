import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import type { Trip } from "@/lib/api/types";
import { addDaysISO, DEMO_TODAY } from "@/lib/dates";
import { DRIVER_ID } from "@/lib/driverSession";
import { useDriverQuery } from "@/lib/queries/driversQueries";
import { useUnreadCountQuery } from "@/lib/queries/notificationsQueries";
import { useTripsQuery } from "@/lib/queries/tripsQueries";

export type TabKey = "upcoming" | "completed" | "cancelled";

/** Seed trips run about a week out from "today" — same window, now relative
 * to the real device date instead of a fixed calendar day. */
const UPCOMING_WINDOW_END = addDaysISO(DEMO_TODAY, 6);

function sortByDeparture(a: Trip, b: Trip) {
  return (
    a.date.localeCompare(b.date) ||
    a.departTime.localeCompare(b.departTime) ||
    a.code.localeCompare(b.code)
  );
}

export function useDriverTripsBoard() {
  const router = useRouter();
  const { t } = useTranslation();
  const [tab, setTab] = useState<TabKey>("upcoming");

  const driverQuery = useDriverQuery(DRIVER_ID);
  const tripsQuery = useTripsQuery();
  const { data: driver } = driverQuery;
  const { data: trips, isLoading } = tripsQuery;
  const { count: unread } = useUnreadCountQuery("driver");

  // The roster id comes from the driver's own record, not the portal switch:
  // every departure is matched against the id the API assigned this account.
  const mine = useMemo(
    () => (trips ?? []).filter((trip) => trip.driverId === driver?.id),
    [trips, driver],
  );

  const nextTrip = useMemo(() => {
    // The car leaving next is today's or a later one — a departure that already
    // left is never "next" — and one already boarding leads the day.
    const active = mine.filter((trip) => trip.status !== "completed").sort(sortByDeparture);
    const ahead = active.filter((trip) => trip.date >= DEMO_TODAY);
    const pool = ahead.length > 0 ? ahead : active;
    return pool.find((trip) => trip.status === "boarding") ?? pool[0];
  }, [mine]);

  const upcoming = useMemo(
    () =>
      mine
        .filter(
          (trip) =>
            trip.id !== nextTrip?.id &&
            trip.status !== "completed" &&
            trip.date <= UPCOMING_WINDOW_END,
        )
        .sort(sortByDeparture),
    [mine, nextTrip],
  );

  const completed = useMemo(() => mine.filter((trip) => trip.status === "completed"), [mine]);

  const openTrip = (trip: Trip) =>
    router.push({ pathname: "/driver/trip/[id]", params: { id: trip.id } });

  const tabs: { key: TabKey; label: string; count?: number }[] = [
    {
      key: "upcoming",
      label: t("driver.tabs.upcoming", { count: upcoming.length }),
      count: upcoming.length,
    },
    { key: "completed", label: t("driver.tabs.completed") },
    { key: "cancelled", label: t("driver.tabs.cancelled") },
  ];

  const visible = tab === "upcoming" ? upcoming : tab === "completed" ? completed : [];

  return {
    t,
    router,
    tab,
    setTab,
    tabs,
    driverQuery,
    tripsQuery,
    driver,
    isLoading,
    unread,
    nextTrip,
    visible,
    openTrip,
  };
}

export type DriverTripsBoard = ReturnType<typeof useDriverTripsBoard>;
