import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  collectDriverCash,
  type DriverSeatState,
  type DriverTripFilter,
  type DriverTripStatus,
  getMyDriverTrip,
  getMyDriverTrips,
  setDriverSeatState,
  setDriverTripStatus,
} from "../api/driverAppApi";
import { QUERY_KEYS } from "./queryKeys";

export function useMyDriverTripsQuery(filter: DriverTripFilter = "all") {
  return useQuery({
    queryKey: QUERY_KEYS.driverApp.trips(filter),
    queryFn: () => getMyDriverTrips(filter),
    placeholderData: (previous) => previous,
  });
}

export function useMyDriverTripQuery(tripId?: string) {
  return useQuery({
    queryKey: QUERY_KEYS.driverApp.trip(tripId ?? "none"),
    queryFn: () => getMyDriverTrip(tripId as string),
    enabled: Boolean(tripId),
    gcTime: 30 * 60_000,
  });
}

function useInvalidateDriverTrip(tripId?: string) {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.driverApp.all });
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.stats.driver("week") });
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.stats.driver("month") });
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.stats.driver("year") });
    if (tripId) {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.driverApp.trip(tripId) });
    }
  };
}

export function useDriverTripStatusMutation(tripId: string) {
  const invalidate = useInvalidateDriverTrip(tripId);
  return useMutation({
    mutationFn: (status: DriverTripStatus) => setDriverTripStatus(tripId, status),
    onSuccess: invalidate,
  });
}

export function useDriverSeatStateMutation(tripId: string) {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateDriverTrip(tripId);
  return useMutation({
    mutationFn: ({
      bookingId,
      seatId,
      state,
    }: {
      bookingId: string;
      seatId: string;
      state: DriverSeatState;
    }) => setDriverSeatState(bookingId, seatId, state),
    onSuccess: () => {
      invalidate();
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.trips.all });
    },
  });
}

export function useCollectCashMutation(tripId: string) {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateDriverTrip(tripId);
  return useMutation({
    mutationFn: (bookingId: string) => collectDriverCash(bookingId),
    onSuccess: () => {
      invalidate();
      // The owner's booking board and the passenger's receipt read the same row.
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.bookings.all });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.trips.all });
    },
  });
}
