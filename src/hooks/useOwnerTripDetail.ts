import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

import type { TripStatus } from "@/lib/api/types";
import { corridorStops } from "@/lib/corridor";
import { useDriverQuery } from "@/lib/queries/driversQueries";
import {
  useSeatMapQuery,
  useSetTripStatusMutation,
  useTripBookingsQuery,
  useTripQuery,
} from "@/lib/queries/tripsQueries";

export type StopState = "done" | "passed" | "active" | "upcoming";

export function useOwnerTripDetail() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const tripQuery = useTripQuery(id);
  const { data: trip } = tripQuery;
  const { data: seats } = useSeatMapQuery(id);
  const { data: driver } = useDriverQuery(trip?.driverId);
  const { data: bookings } = useTripBookingsQuery(id);
  const setStatusMutation = useSetTripStatusMutation();

  const tripBookings = (bookings ?? []).filter(
    (booking) => booking.status !== "cancelled" && booking.status !== "rejected",
  );
  const accepted = tripBookings.filter(
    (booking) => booking.status === "confirmed" || booking.status === "completed",
  );
  const pending = tripBookings.filter((booking) => booking.status === "new");
  const booked = accepted.reduce((sum, booking) => sum + booking.amount, 0);
  const paid = accepted
    .filter((booking) => booking.paymentStatus === "paid" || booking.paymentCollectedAt)
    .reduce((sum, booking) => sum + booking.amount, 0);
  const pendingAmount = pending.reduce((sum, booking) => sum + booking.amount, 0);
  const bookedSeats = (seats ?? []).filter((seat) => seat.status !== "available").length;
  const freeSeats = Math.max(0, (trip?.seatsTotal ?? 0) - bookedSeats);
  const allSold = booked + pendingAmount + freeSeats * (trip?.price ?? 0);

  const openEdit = () =>
    router.push({ pathname: "/owner/trip/edit/[id]", params: { id: id ?? "" } });

  const openBooking = (bookingId: string) =>
    router.push({ pathname: "/owner/booking/[id]", params: { id: bookingId } });

  const status: TripStatus = trip?.status ?? "scheduled";
  const live = status === "on-road";
  const boarding = status === "boarding";
  const done = status === "completed";

  // The owner sees the same lifecycle the driver records. There is no AVL
  // source, so a stop is never invented as "passed" or "live"; only the
  // first stop is marked active once the car is actually moving.
  const stopStates: StopState[] = done
    ? ["done", "done", "done", "done"]
    : boarding
      ? ["active", "upcoming", "upcoming", "upcoming"]
      : live
        ? ["done", "upcoming", "upcoming", "upcoming"]
        : ["upcoming", "upcoming", "upcoming", "upcoming"];

  const stops = (trip ? corridorStops(trip) : []).map((stop, index) => ({
    city: t(`common.${stop.city.toLowerCase()}`),
    time: `${stop.time} ${stop.period}`,
    state: stopStates[index],
  }));

  const setStatus = (next: TripStatus) => {
    if (!trip) return;
    setStatusMutation.mutate({ tripId: trip.id, status: next });
  };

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
    pendingAmount,
    pendingCount: pending.length,
    paid,
    bookedSeats,
    allSold,
    openEdit,
    openBooking,
    		live,
		boarding,
		done,
		stops,
		setStatus,
		isUpdatingStatus: setStatusMutation.isPending,
		statusError: setStatusMutation.isError,
	};
}

export type OwnerTripDetailScreen = ReturnType<typeof useOwnerTripDetail>;
