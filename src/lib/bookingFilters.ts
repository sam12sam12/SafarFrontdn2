import type { Booking, Trip } from "@/lib/api/types";

export type BookingStatusFilter =
  | "all"
  | "new"
  | "confirmed"
  | "rejected"
  | "cancelled";
export type BookingKindFilter = "all" | "shared" | "vip";

type OwnerBookingFilterState = {
  status: BookingStatusFilter;
  kind: BookingKindFilter;
  search: string;
};

/** One card per departure: the trip on top, its passengers below. */
type OwnerBookingGroup = { trip: Trip; bookings: Booking[] };

export function bookingStatusCounts(bookings: Booking[]) {
  return {
    all: bookings.length,
    new: bookings.filter((booking) => booking.status === "new").length,
    confirmed: bookings.filter((booking) => booking.status === "confirmed").length,
    rejected: bookings.filter((booking) => booking.status === "rejected").length,
    cancelled: bookings.filter((booking) => booking.status === "cancelled").length,
  };
}

const byDeparture = (a: Trip, b: Trip) =>
  `${a.date}${a.departTime}`.localeCompare(`${b.date}${b.departTime}`);

function matchesSearch(booking: Booking, needle: string) {
  if (!needle) return true;
  return (
    booking.passengerName.toLowerCase().includes(needle) ||
    booking.code.toLowerCase().includes(needle) ||
    booking.phone.toLowerCase().includes(needle)
  );
}

/**
 * The board's single filtering pass: status (pending / confirmed / rejected / cancelled),
 * kind (shared / VIP, read off the booking's trip) and the search box, then
 * grouped by departure and ordered by the next car out.
 */
export function ownerBookingGroups(
  bookings: Booking[],
  trips: Trip[],
  filters: OwnerBookingFilterState,
): OwnerBookingGroup[] {
  const tripById = new Map(trips.map((trip) => [trip.id, trip]));
  const needle = filters.search.trim().toLowerCase();
  const groups = new Map<string, OwnerBookingGroup>();

  for (const booking of bookings) {
    const trip = tripById.get(booking.tripId);
    if (!trip) continue;
    if (filters.status !== "all" && booking.status !== filters.status) continue;
    if (filters.kind !== "all" && trip.service !== filters.kind) continue;
    if (!matchesSearch(booking, needle)) continue;

    const group = groups.get(trip.id) ?? { trip, bookings: [] };
    group.bookings.push(booking);
    groups.set(trip.id, group);
  }

  // Requests waiting on the owner always surface first: the departures holding
  // them rise to the top of the board, and inside a card the unconfirmed
  // passengers sit above the rest.
  const waitingFirst = (bookings: Booking[]) =>
    [...bookings].sort(
      (a, b) => Number(b.status === "new") - Number(a.status === "new"),
    );

  const pendingCount = (group: OwnerBookingGroup) =>
    group.bookings.filter((booking) => booking.status === "new").length;

  return [...groups.values()]
    .map((group) => ({ ...group, bookings: waitingFirst(group.bookings) }))
    .sort(
      (a, b) => pendingCount(b) - pendingCount(a) || byDeparture(a.trip, b.trip),
    );
}
