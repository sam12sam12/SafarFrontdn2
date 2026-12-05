import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import type { Trip } from "@/lib/api/types";
import { tripStart } from "@/lib/dates";
import { DRIVER_ID } from "@/lib/driverSession";
import { useMyDriverTripsQuery } from "@/lib/queries/driverAppQueries";
import { useDriverQuery } from "@/lib/queries/driversQueries";
import { useUnreadCountQuery } from "@/lib/queries/notificationsQueries";

export type TabKey = "upcoming" | "completed" | "all";

function sortByDeparture(a: Trip, b: Trip) {
  return (
    a.date.localeCompare(b.date) ||
    a.departTime.localeCompare(b.departTime) ||
    a.code.localeCompare(b.code)
  );
}

function sortByRecent(a: Trip, b: Trip) {
  return sortByDeparture(b, a);
}

const startOfTrip = (trip: Trip) =>
  tripStart(trip.date, trip.departTime, trip.departPeriod).valueOf();

export function useDriverTripsBoard() {
  const router = useRouter();
  const { t } = useTranslation();
  const [tab, setTab] = useState<TabKey>("upcoming");

  const driverQuery = useDriverQuery(DRIVER_ID);
  const tripsQuery = useMyDriverTripsQuery("all");
  const { data: driver } = driverQuery;
  const { data: trips, isLoading, isError, error, refetch, isRefetching } = tripsQuery;
  const { count: unread } = useUnreadCountQuery("driver");

  const mine = useMemo(() => trips ?? [], [trips]);

  const nextTrip = useMemo(() => {
    const sorted = [...mine].sort(sortByDeparture);
    const moving = sorted.find(
      (trip) => trip.status === "boarding" || trip.status === "on-road",
    );
    if (moving) return moving;

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    return sorted.find(
      (trip) => trip.status !== "completed" && startOfTrip(trip) >= todayStart.getTime(),
    );
  }, [mine]);

  const upcoming = useMemo(() => {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    return mine
      .filter(
        (trip) =>
          trip.id !== nextTrip?.id &&
          trip.status !== "completed" &&
          startOfTrip(trip) >= todayStart.getTime(),
      )
      .sort(sortByDeparture);
  }, [mine, nextTrip]);

  const completed = useMemo(
    () => mine.filter((trip) => trip.status === "completed").sort(sortByRecent),
    [mine],
  );

  const all = useMemo(() => [...mine].sort(sortByRecent), [mine]);

  const openTrip = (trip: Trip) =>
    router.push({ pathname: "/driver/trip/[id]", params: { id: trip.id } });

  const tabs: { key: TabKey; label: string; count?: number }[] = [
    {
      key: "upcoming",
      label: t("driver.tabs.upcoming", { count: upcoming.length }),
      count: upcoming.length,
    },
    { key: "completed", label: t("driver.tabs.completed"), count: completed.length },
    { key: "all", label: t("driver.tabs.all"), count: all.length },
  ];

  const visible = tab === "upcoming" ? upcoming : tab === "completed" ? completed : all;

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
    isError,
    error,
    refetch,
    isRefetching,
    unread,
    nextTrip,
    visible,
    openTrip,
  };
}

export type DriverTripsBoard = ReturnType<typeof useDriverTripsBoard>;
