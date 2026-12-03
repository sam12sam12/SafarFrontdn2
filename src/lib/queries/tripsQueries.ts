import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getData, patchData, postData } from "@/lib/api/client";
import type { City, Seat, ServiceType, Trip } from "@/lib/api/types";
import { queryKeys, type TripFilter } from "./queryKeys";

function fetchTrips(filter: TripFilter = {}) {
  return getData<Trip[]>("/trips", {
    ...(filter.from ? { from: filter.from } : {}),
    ...(filter.to ? { to: filter.to } : {}),
    ...(filter.service ? { service: filter.service } : {}),
    ...(filter.date ? { date: filter.date } : {}),
    ...(filter.status?.length ? { status: filter.status.join(",") } : {}),
  });
}

export function useTrips(filter?: TripFilter) {
  return useQuery({
    queryKey: queryKeys.trips.list(filter),
    queryFn: () => fetchTrips(filter),
    // Filter/tab changes keep the previous rows on screen instead of
    // flashing a full skeleton on every switch.
    placeholderData: (previous) => previous,
  });
}

export function useTrip(tripId?: string, refetchIntervalMs?: number) {
  return useQuery({
    queryKey: queryKeys.trips.detail(tripId ?? "none"),
    queryFn: () => getData<Trip>(`/trips/${tripId}`),
    enabled: Boolean(tripId),
    refetchInterval: refetchIntervalMs,
  });
}

export function useSeatMap(tripId?: string) {
  return useQuery({
    queryKey: queryKeys.trips.seats(tripId ?? "none"),
    queryFn: () => getData<Seat[]>(`/trips/${tripId}/seats`),
    enabled: Boolean(tripId),
  });
}

export type ScheduleTripInput = {
  from: City;
  to: City;
  date: string;
  departTime: string;
  arriveTime: string;
  departPeriod: "AM" | "PM";
  arrivePeriod: "AM" | "PM";
  service: ServiceType;
  price: number;
  /** Shared trips only: fare of seat 01, the one with extra legroom. */
  frontSeatPrice?: number;
  driverId?: string;
  boardingPoint: string;
  dropOffPoint: string;
  draft?: boolean;
  note?: string;
  restStop?: boolean;
};

export function useScheduleTrip() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: ScheduleTripInput) => {
      // No departure exists without a car and a driver — the API enforces the
      // same rule, this is just the earlier, clearer failure.
      if (!input.driverId) throw new Error("A driver is required to schedule a trip");
      return postData<Trip>("/trips", {
        from: input.from,
        to: input.to,
        date: input.date,
        departTime: input.departTime,
        departPeriod: input.departPeriod,
        arriveTime: input.arriveTime,
        arrivePeriod: input.arrivePeriod,
        service: input.service,
        price: input.price,
        ...(input.frontSeatPrice ? { frontSeatPrice: input.frontSeatPrice } : {}),
        driverId: input.driverId,
        boardingPoint: input.boardingPoint,
        dropOffPoint: input.dropOffPoint,
        ...(input.draft ? { draft: true } : {}),
        ...(input.note ? { note: input.note } : {}),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.trips.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.drivers.all });
    },
  });
}

type UpdateTripInput = {
  tripId: string;
  date?: string;
  departTime?: string;
  departPeriod?: "AM" | "PM";
  arriveTime?: string;
  arrivePeriod?: "AM" | "PM";
  price?: number;
  boardingPoint?: string;
};

/** Owner edit of a departure's schedule/fare. Seat prices are derived from the
 * trip server-side, so a fare change shows on open seats immediately; existing
 * bookings keep their original amount. */
export function useUpdateTrip() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ tripId, ...patch }: UpdateTripInput) =>
      patchData<Trip>(`/trips/${tripId}`, {
        ...(patch.date ? { date: patch.date } : {}),
        ...(patch.departTime ? { departTime: patch.departTime } : {}),
        ...(patch.departPeriod ? { departPeriod: patch.departPeriod } : {}),
        ...(patch.arriveTime ? { arriveTime: patch.arriveTime } : {}),
        ...(patch.arrivePeriod ? { arrivePeriod: patch.arrivePeriod } : {}),
        ...(typeof patch.price === "number" && patch.price > 0
          ? { price: patch.price }
          : {}),
        ...(patch.boardingPoint ? { boardingPoint: patch.boardingPoint } : {}),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.trips.all });
    },
  });
}

export function useAssignDriver() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ tripId, driverId }: { tripId: string; driverId: string }) =>
      patchData<Trip>(`/trips/${tripId}/driver`, { driverId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.trips.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.drivers.all });
    },
  });
}
