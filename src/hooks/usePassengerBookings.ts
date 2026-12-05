import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { useAuth } from "@/hooks/useAuth";
import { useRefreshQueries } from "@/hooks/useRefreshQueries";
import { useBookingsQuery } from "@/lib/queries/bookingsQueries";
import { useDriversQuery } from "@/lib/queries/driversQueries";
import { useTripsQuery } from "@/lib/queries/tripsQueries";
import { refreshPassengerBookings } from "@/utils/helpers/refreshers";

/** The passenger board is filtered by the booking's own lifecycle, not by a
 * vague "upcoming/completed" split: a request waiting on the desk, an accepted
 * seat, a declined request, and a passenger cancellation are four different
 * things and get four different options. */
export type Tab =
  | "all"
  | "pending"
  | "accepted"
  | "rejected"
  | "completed"
  | "cancelled";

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

  const active = useMemo(
    () =>
      (bookings ?? []).filter(
        (booking) => booking.status === "new" || booking.status === "confirmed",
      ),
    [bookings],
  );
  const pending = useMemo(
    () => active.filter((booking) => booking.status === "new"),
    [active],
  );
  const accepted = useMemo(
    () => active.filter((booking) => booking.status === "confirmed"),
    [active],
  );
  const completed = useMemo(
    () => (bookings ?? []).filter((booking) => booking.status === "completed"),
    [bookings],
  );
  const rejected = useMemo(
    () => (bookings ?? []).filter((booking) => booking.status === "rejected"),
    [bookings],
  );
  const cancelled = useMemo(
    () => (bookings ?? []).filter((booking) => booking.status === "cancelled"),
    [bookings],
  );

  const findTrip = (tripId: string) => trips?.find((trip) => trip.id === tripId);

  const tabs = [
    { label: t("bookings.tabAll"), value: "all" as Tab },
    { label: t("bookings.statusPending"), value: "pending" as Tab },
    { label: t("bookings.statusAccepted"), value: "accepted" as Tab },
    { label: t("bookings.statusRejected"), value: "rejected" as Tab },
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
    active,
    pending,
    accepted,
    completed,
    rejected,
    cancelled,
    findTrip,
    refreshing: isRefreshing,
    refresh: onRefresh,
  };
}

export type PassengerBookingsScreen = ReturnType<typeof usePassengerBookings>;
