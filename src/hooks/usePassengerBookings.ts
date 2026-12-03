import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { useBookingsQuery } from "@/lib/queries/bookingsQueries";
import { useDriversQuery } from "@/lib/queries/driversQueries";
import { useTripsQuery } from "@/lib/queries/tripsQueries";

export type Tab = "all" | "upcoming" | "completed" | "cancelled";

export function usePassengerBookings() {
  const router = useRouter();
  const { t } = useTranslation();
  const [tab, setTab] = useState<Tab>("all");

  const bookingsQuery = useBookingsQuery("passenger");
  const tripsQuery = useTripsQuery();
  const { data: drivers } = useDriversQuery();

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

  const refresh = () => {
    bookingsQuery.refetch();
    tripsQuery.refetch();
  };

  return {
    t,
    router,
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
    refreshing: bookingsQuery.isRefetching || tripsQuery.isRefetching,
    refresh,
    nextTab: tab === "all" || tab === "upcoming",
    showCompleted: tab === "all" || tab === "completed",
    showCancelled: tab === "all" || tab === "cancelled",
  };
}

export type PassengerBookingsScreen = ReturnType<typeof usePassengerBookings>;
