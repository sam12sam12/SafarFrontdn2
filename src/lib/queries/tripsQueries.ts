import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  assignTripDriver,
  	getTrip,
	getTripBookings,
	getTrips,
	getTripSeats,
	scheduleTrip,
	setTripStatus,
  updateTrip,
  type ScheduleTripInput,
  type TripFilter,
  type UpdateTripInput,
} from "../api/tripsApi";
import { findCachedTrip } from "./cachedRows";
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
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: QUERY_KEYS.trips.detail(tripId ?? "none"),
    queryFn: () => getTrip(tripId as string),
    enabled: Boolean(tripId),
    refetchInterval: refetchIntervalMs,
    // Open on the row the list already holds, then refetch behind it. A
    // failed/slow request therefore leaves the known trip on screen instead
    // of an empty edit form. `0` marks it stale so the fresh copy still loads.
    initialData: () => findCachedTrip(queryClient, tripId),
    initialDataUpdatedAt: 0,
    gcTime: 30 * 60_000,
  });
}

export function useTripBookingsQuery(tripId?: string) {
  return useQuery({
    queryKey: QUERY_KEYS.trips.bookings(tripId ?? "none"),
    queryFn: () => getTripBookings(tripId as string),
    enabled: Boolean(tripId),
  });
}

export function useSetTripStatusMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ tripId, status }: { tripId: string; status: Parameters<typeof setTripStatus>[1] }) =>
      setTripStatus(tripId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.trips.all });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.bookings.all });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.drivers.all });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.stats.all });
    },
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
