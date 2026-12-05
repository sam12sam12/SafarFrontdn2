import type { QueryKey } from "@tanstack/react-query";

import type { TripStatus } from "@/lib/api/types";
import { QUERY_KEYS } from "@/lib/queries/queryKeys";

/** The owner board fetches only live departures; refreshing must use the
 * same filter or `invalidateQueries` would miss the active key. */
const OWNER_TRIP_STATUSES: TripStatus[] = [
  "scheduled",
  "boarding",
  "on-road",
  "full",
  "needs-driver",
  "draft",
];

/** Home's pull-to-refresh: the shared departures list plus the driver cards
 * inside every trip row. Exact keys — `trips.all` would also refetch the
 * owner/driver boards' filtered lists. */
export function refreshPassengerHome(): QueryKey[] {
  return [QUERY_KEYS.trips.list(), QUERY_KEYS.drivers.list()];
}

/** My Trips: the account's bookings and the trips they point at. */
export function refreshPassengerBookings(): QueryKey[] {
  return [QUERY_KEYS.bookings.list("passenger"), QUERY_KEYS.trips.list()];
}

/** Owner board: the filtered departures key the hook actually renders, plus
 * the fleet rows each trip card names a driver from. */
export function refreshOwnerTripsBoard(): QueryKey[] {
  return [
    QUERY_KEYS.trips.list({ status: OWNER_TRIP_STATUSES }),
    QUERY_KEYS.drivers.list(),
  ];
}

/** Owner bookings: every booking plus the trips they group under. */
export function refreshOwnerBookingsBoard(): QueryKey[] {
  return [QUERY_KEYS.bookings.list("owner"), QUERY_KEYS.trips.list()];
}

/** Owner stats: the period's aggregate and the three boards its blocks are
 * derived from. */
export function refreshOwnerStats(range: string): QueryKey[] {
  return [
    QUERY_KEYS.stats.owner(range),
    QUERY_KEYS.drivers.list(),
    QUERY_KEYS.trips.list(),
    QUERY_KEYS.bookings.list("owner"),
  ];
}

/** Driver board: the driver-scoped departures and the driver's own record. */
export function refreshDriverBoard(): QueryKey[] {
  return [QUERY_KEYS.driverApp.all, QUERY_KEYS.drivers.detail("me")];
}

/** Driver trip: the scoped manifest plus the driver card beside the map. */
export function refreshDriverTrip(tripId: string | undefined): QueryKey[] {
  return [QUERY_KEYS.driverApp.trip(tripId ?? "none"), QUERY_KEYS.drivers.detail("me")];
}

/** A trip screen's own data: the trip and its live seat map. */
export function refreshTripAndSeats(tripId: string | undefined): QueryKey[] {
  return [
    QUERY_KEYS.trips.detail(tripId ?? "none"),
    QUERY_KEYS.trips.seats(tripId ?? "none"),
  ];
}

/** Checkout: the trip being paid for and the passenger profile prefilling it. */
export function refreshCheckout(tripId: string | undefined): QueryKey[] {
  return [QUERY_KEYS.trips.detail(tripId ?? "none"), QUERY_KEYS.profile];
}

/** Confirmation: the fresh booking and its trip. */
export function refreshBookingConfirmed(
  bookingId: string | undefined,
  tripId: string | undefined,
): QueryKey[] {
  return [
    QUERY_KEYS.bookings.detail(bookingId ?? "none"),
    QUERY_KEYS.trips.detail(tripId ?? "none"),
  ];
}

/** Tracking: the trip's progress and the driver card beside the map. */
export function refreshTracking(
  tripId: string | undefined,
  driverId: string | undefined,
): QueryKey[] {
  return [
    QUERY_KEYS.trips.detail(tripId ?? "none"),
    QUERY_KEYS.drivers.detail(driverId ?? "none"),
  ];
}
