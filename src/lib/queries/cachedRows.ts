import type { QueryClient } from "@tanstack/react-query";

import type { Booking, Driver, Trip } from "../api/types";
import { QUERY_KEYS } from "./queryKeys";

/** Detail screens are reached from a list that already holds the same row.
 * Seeding the detail query with it means an edit form opens on known data
 * immediately — a slow or failed refetch can never present a blank form,
 * because the cached row stays on screen while the request is in flight. */
function findInLists<T extends { id: string }>(
  queryClient: QueryClient,
  rootKey: readonly unknown[],
  id: string | undefined,
): T | undefined {
  if (!id) return undefined;
  for (const [, rows] of queryClient.getQueriesData<T[]>({ queryKey: rootKey })) {
    const hit = rows?.find((row) => row.id === id);
    if (hit) return hit;
  }
  return undefined;
}

export function findCachedTrip(queryClient: QueryClient, tripId?: string) {
  return findInLists<Trip>(queryClient, QUERY_KEYS.trips.all, tripId);
}

export function findCachedDriver(queryClient: QueryClient, driverId?: string) {
  return findInLists<Driver>(queryClient, QUERY_KEYS.drivers.all, driverId);
}

export function findCachedBooking(queryClient: QueryClient, bookingId?: string) {
  return findInLists<Booking>(queryClient, QUERY_KEYS.bookings.all, bookingId);
}
