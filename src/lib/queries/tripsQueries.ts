import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  assignTripDriver,
  getTrip,
  getTrips,
  getTripSeats,
  scheduleTrip,
  updateTrip,
  type ScheduleTripInput,
  type TripFilter,
  type UpdateTripInput,
} from "../api/tripsApi";
import { QUERY_KEYS } from "./queryKeys";

export type { ScheduleTripInput, TripFilter, UpdateTripInput };

export function useTripsQuery(filter?: TripFilter) {
  return useQuery({
    queryKey: QUERY_KEYS.trips.list(filter),
    queryFn: () => getTrips(filter),
    // Filter/tab changes keep the previous rows on screen instead of
    // flashing a full skeleton on every switch.
    placeholderData: (previous) => previous,
  });
}

export function useTripQuery(tripId?: string, refetchIntervalMs?: number) {
  return useQuery({
    queryKey: QUERY_KEYS.trips.detail(tripId ?? "none"),
    queryFn: () => getTrip(tripId as string),
    enabled: Boolean(tripId),
    refetchInterval: refetchIntervalMs,
  });
}

export function useSeatMapQuery(tripId?: string) {
  return useQuery({
    queryKey: QUERY_KEYS.trips.seats(tripId ?? "none"),
    queryFn: () => getTripSeats(tripId as string),
    enabled: Boolean(tripId),
  });
}

export function useScheduleTripMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: ScheduleTripInput) => scheduleTrip(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.trips.all });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.drivers.all });
    },
  });
}

/** Owner edit of a departure's schedule/fare. Seat prices are derived from the
 * trip server-side, so a fare change shows on open seats immediately; existing
 * bookings keep their original amount. */
export function useUpdateTripMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateTripInput) => updateTrip(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.trips.all });
    },
  });
}

export function useAssignDriverMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ tripId, driverId }: { tripId: string; driverId: string }) =>
      assignTripDriver(tripId, driverId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.trips.all });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.drivers.all });
    },
  });
}
