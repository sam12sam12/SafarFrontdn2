import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

import type { TripStatus } from "@/lib/api/types";
import { corridorStops } from "@/lib/corridor";
import { useBookingsQuery } from "@/lib/queries/bookingsQueries";
import { useDriverQuery } from "@/lib/queries/driversQueries";
import { useSeatMapQuery, useTripQuery } from "@/lib/queries/tripsQueries";

export type StopState = "done" | "passed" | "active" | "upcoming";

export function useOwnerTripDetail() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const tripQuery = useTripQuery(id);
  const { data: trip } = tripQuery;
  const { data: seats } = useSeatMapQuery(id);
  const { data: driver } = useDriverQuery(trip?.driverId);
  const { data: bookings } = useBookingsQuery("owner");

  const tripBookings = (bookings ?? []).filter(
    (booking) => booking.tripId === id && booking.status !== "cancelled",
  );
  const booked = tripBookings.reduce((sum, booking) => sum + booking.amount, 0);
  const paid = tripBookings
    .filter((booking) => booking.paymentStatus === "paid")
    .reduce((sum, booking) => sum + booking.amount, 0);
  const bookedSeats = (seats ?? []).filter((seat) => seat.status !== "available").length;
  const freeSeats = Math.max(0, (trip?.seatsTotal ?? 0) - bookedSeats);
  const allSold = booked + freeSeats * (trip?.price ?? 0);

  const openEdit = () =>
    router.push({ pathname: "/owner/trip/edit/[id]", params: { id: id ?? "" } });

  const openBooking = (bookingId: string) =>
    router.push({ pathname: "/owner/booking/[id]", params: { id: bookingId } });

  const status: TripStatus = trip?.status ?? "scheduled";
  const live = status === "on-road";
  const boarding = status === "boarding";
  const done = status === "completed";

  const stopStates: StopState[] = live
    ? ["done", "passed", "active", "upcoming"]
    : done
      ? ["done", "done", "done", "done"]
      : boarding
        ? ["active", "upcoming", "upcoming", "upcoming"]
        : ["upcoming", "upcoming", "upcoming", "upcoming"];

  const stops = (trip ? corridorStops(trip) : []).map((stop, index) => ({
    city: t(`common.${stop.city.toLowerCase()}`),
    time: `${stop.time} ${stop.period}`,
    state: stopStates[index],
    note: index === 2 && stopStates[2] === "active" ? t("trip.stopBadge") : undefined,
  }));

  return {
    t,
    i18n,
    router,
    id,
    tripQuery,
    trip,
    seats,
    driver,
    tripBookings,
    booked,
    paid,
    bookedSeats,
    allSold,
    openEdit,
    openBooking,
    live,
    boarding,
    done,
    stops,
  };
}

export type OwnerTripDetailScreen = ReturnType<typeof useOwnerTripDetail>;
