import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { useAuth } from "@/hooks/useAuth";
import { useRefreshQueries } from "@/hooks/useRefreshQueries";
import { useBookingsQuery } from "@/lib/queries/bookingsQueries";
import { useDriversQuery } from "@/lib/queries/driversQueries";
import { useTripsQuery } from "@/lib/queries/tripsQueries";
import { refreshPassengerBookings } from "@/utils/helpers/refreshers";

export type Tab = "all" | "upcoming" | "completed" | "cancelled";

export function usePassengerBookings() {
  const router = useRouter();
  const { t } = useTranslation();
  const [tab, setTab] = useState<Tab>("all");

  // A guest sees no bookings at all: the request is never sent, so the demo
  // account the API impersonates can't leak its trips into My Trips.
  const { isSignedIn, isPending: sessionPending, signIn } = useAuth();
  const bookingsQuery = useBookingsQuery("passenger", {
    enabled: isSignedIn && !sessionPending,
  });
  const tripsQuery = useTripsQuery();
  const { data: drivers } = useDriversQuery();
  const { isRefreshing, onRefresh } = useRefreshQueries(refreshPassengerBookings());

  const bookings = bookingsQuery.data;
  const trips = tripsQuery.data;

  const next = useMemo(
    () =>
      (bookings ?? []).find(
        (booking) => booking.status === "confirmed" || booking.status === "new",
      ),
    [bookings],
  );
  const completed = useMemo(
    () => (bookings ?? []).filter((booking) => booking.status === "completed"),
    [bookings],
  );
  const cancelled = useMemo(
    () => (bookings ?? []).filter((booking) => booking.status === "cancelled"),
    [bookings],
  );

  const findTrip = (tripId: string) => trips?.find((trip) => trip.id === tripId);
  const nextTrip = next ? findTrip(next.tripId) : undefined;
  const nextDriver = drivers?.find((driver) => driver.id === nextTrip?.driverId);

  const tabs = [
    { label: t("bookings.tabAll"), value: "all" as Tab },
    { label: t("bookings.tabUpcoming"), value: "upcoming" as Tab },
    { label: t("bookings.tabCompleted"), value: "completed" as Tab },
    { label: t("bookings.tabCancelled"), value: "cancelled" as Tab },
  ];

  return {
    t,
    router,
    isSignedIn,
    sessionPending,
    signIn,
    tab,
    setTab,
    tabs,
    bookingsQuery,
    tripsQuery,
    drivers,
    next,
    nextTrip,
    nextDriver,
    findTrip,
    completed,
    cancelled,
    refreshing: isRefreshing,
    refresh: onRefresh,
    nextTab: tab === "all" || tab === "upcoming",
    showCompleted: tab === "all" || tab === "completed",
    showCancelled: tab === "all" || tab === "cancelled",
  };
}

export type PassengerBookingsScreen = ReturnType<typeof usePassengerBookings>;
