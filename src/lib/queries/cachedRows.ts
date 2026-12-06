import type { QueryClient } from "@tanstack/react-query";

import type { Booking, Driver, Trip } from "../api/types";
import { QUERY_KEYS } from "./queryKeys";

type Row = { id: string };

/** A cached row is only usable if it is an object carrying a string id; a
 * partial/hand-written cache entry must not be able to crash a screen. */
function isRow(value: unknown): value is Row {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as { id?: unknown }).id === "string"
  );
}

/**
 * Find a row in any cached list of one domain.
 *
 * React Query matches query keys **by prefix**, so asking for `["bookings"]`
 * also returns `["bookings", "detail", id]` — and that entry holds a single
 * object, not an array. Reading `.find` off it threw
 * `undefined is not a function` while seeding the confirmation screen.
 * Only `[root, "list", …]` entries are lists, so everything else is skipped,
 * the data is checked with `Array.isArray`, and the whole lookup is wrapped so
 * cache seeding can never take a render down.
 */
function findInLists<T extends Row>(
  queryClient: QueryClient,
  rootKey: readonly unknown[],
  id: string | undefined,
): T | undefined {
  if (!id) return undefined;

  try {
    for (const query of queryClient.getQueryCache().findAll({ queryKey: rootKey })) {
      const key = query.queryKey;
      // detail / seat-map / trip-bookings entries live under the same root but
      // are objects, so only the list branch is meaningful here.
      if (key[1] !== "list") continue;

      const rows: unknown = queryClient.getQueryData(key);
      if (!Array.isArray(rows)) continue;

      const hit = rows.find((row) => isRow(row) && row.id === id);
      if (hit) return hit as T;
    }
  } catch {
    // A seed is an optimisation, never a requirement: fall through to the
    // fetch rather than surfacing a cache-shape error to the user.
    return undefined;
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
