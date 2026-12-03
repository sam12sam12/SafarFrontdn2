import { useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";

import type { TripStatus } from "@/lib/api/types";
import { corridorStops } from "@/lib/corridor";
import { useBookingsQuery } from "@/lib/queries/bookingsQueries";
import { useDriverQuery } from "@/lib/queries/driversQueries";
import { useSeatMapQuery, useTripQuery } from "@/lib/queries/tripsQueries";

export type StopState = "done" | "passed" | "active" | "upcoming";

export function useDriverTripDetail() {
  const { t, i18n } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const tripQuery = useTripQuery(id);
  const seatsQuery = useSeatMapQuery(id);
  const { data: trip } = tripQuery;
  const { data: seats, isLoading: seatsLoading } = seatsQuery;
  const { data: bookings } = useBookingsQuery("owner");
  const { data: driver } = useDriverQuery(trip?.driverId);

  const loading = tripQuery.isLoading || seatsLoading || !trip;

  const status: TripStatus = trip?.status ?? "scheduled";
  const live = status === "on-road";
  const boarding = status === "boarding";
  const done = status === "completed";
  const arriveLabel = `${trip?.arriveTime ?? "01:15"} ${trip?.arrivePeriod ?? "PM"}`;

  const onThisTrip = (bookings ?? []).filter((booking) => booking.tripId === id);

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
    tripQuery,
    seatsQuery,
    trip,
    seats,
    driver,
    bookings: onThisTrip,
    loading,
    status,
    live,
    boarding,
    done,
    arriveLabel,
    stops,
  };
}

export type DriverTripDetailScreen = ReturnType<typeof useDriverTripDetail>;
