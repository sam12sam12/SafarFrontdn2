import { useState } from "react";
import { useTranslation } from "react-i18next";

import { showToast } from "@/components/ui/Toast";
import type { TripStatus } from "@/lib/api/types";
import { useBookingsQuery, useCancelBookingMutation } from "@/lib/queries/bookingsQueries";
import { useDriverQuery } from "@/lib/queries/driversQueries";
import { useTripQuery } from "@/lib/queries/tripsQueries";
import { corridorStops } from "@/lib/corridor";

export type StopState = "done" | "passed" | "active" | "upcoming";

/** Everything the trip detail screen derives: the status flags, the corridor
 * stops for this leg, and the passenger's own booking with its cancel action. */
export function useTripDetail(id: string) {
  const { t } = useTranslation();
  const tripQuery = useTripQuery(id);
  const { data: trip } = tripQuery;
  const { data: driver } = useDriverQuery(trip?.driverId);
  const bookingsQuery = useBookingsQuery("passenger");
  const cancelBooking = useCancelBookingMutation();
  const [cancelOpen, setCancelOpen] = useState(false);

  const myBooking = bookingsQuery.data?.find(
    (booking) =>
      booking.tripId === id && (booking.status === "confirmed" || booking.status === "new"),
  );

  // Seats left is the departure's own count the API derived from live bookings,
  // so the seat map and this label are never two numbers.
  const available = trip ? Math.max(trip.seatsTotal - trip.seatsBooked, 0) : 0;
  const status: TripStatus = trip?.status ?? "scheduled";
  const bookable = status === "scheduled" && available > 0;
  const live = status === "on-road";
  const boarding = status === "boarding";
  const done = status === "completed";
  const departLabel = `${trip?.departTime ?? "06:30"} ${trip?.departPeriod ?? "AM"}`;
  const arriveLabel = `${trip?.arriveTime ?? "01:15"} ${trip?.arrivePeriod ?? "PM"}`;

  // Live trips walk the corridor; planned trips preview it; finished trips replay it.
  const stopStates: StopState[] = live
    ? ["done", "passed", "active", "upcoming"]
    : done
      ? ["done", "done", "done", "done"]
      : boarding
        ? ["active", "upcoming", "upcoming", "upcoming"]
        : ["upcoming", "upcoming", "upcoming", "upcoming"];

  // Stops follow the direction of this specific leg: Kandahar → Kabul or back.
  const stops = (trip ? corridorStops(trip) : []).map((stop, index) => ({
    city: t(`common.${stop.city.toLowerCase()}`),
    time: `${stop.time} ${stop.period}`,
    state: stopStates[index],
    note: index === 2 && stopStates[2] === "active" ? t("trip.stopBadge") : undefined,
  }));

  const cancel = () => {
    if (!myBooking) return;
    cancelBooking.mutate(myBooking.id, {
      onSuccess: () => {
        setCancelOpen(false);
        showToast("success", t("bookings.cancelledToast"), t("bookings.cancelledToastSub"));
      },
    });
  };

  return {
    t,
    trip,
    tripQuery,
    driver,
    bookingsQuery,
    myBooking,
    available,
    status,
    bookable,
    live,
    boarding,
    done,
    departLabel,
    arriveLabel,
    stops,
    cancelOpen,
    setCancelOpen,
    cancel,
  };
}
