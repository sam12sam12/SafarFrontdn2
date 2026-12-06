import { CancelledBookingCard } from "@/components/passenger/CancelledBookingCard";
import { CompletedBookingCard } from "@/components/passenger/CompletedBookingCard";
import { NextTripCard } from "@/components/passenger/NextTripCard";
import { EmptyState } from "@/components/ui/EmptyState";
import type { PassengerBookingsScreen } from "@/hooks/usePassengerBookings";
import type { Booking, Trip, TripDriver } from "@/lib/api/types";
import { tripStart } from "@/lib/dates";

/** One row of the bookings list. Every lifecycle state is its own row kind so
 * FlashList recycles the card shapes separately. */
export type BookingRow =
  | { kind: "active"; booking: Booking; trip: Trip; driver?: TripDriver; featured: boolean }
  | { kind: "completed"; booking: Booking; trip: Trip; driver?: TripDriver }
  | { kind: "rejected"; booking: Booking; trip: Trip }
  | { kind: "cancelled"; booking: Booking; trip: Trip };

const departureKey = (trip: Trip) => `${trip.date}${trip.departTime}`;

export function toBookingRows(screen: PassengerBookingsScreen): BookingRow[] {
  const rows: BookingRow[] = [];
  const { tab, pending, accepted, completed, rejected, cancelled, findTrip, drivers } = screen;
  const all = tab === "all";

  const active =
    tab === "pending" ? pending : tab === "accepted" ? accepted : all ? [...pending, ...accepted] : [];

  const now = Date.now();
  const isUpcoming = (trip: Trip) =>
    tripStart(trip.date, trip.departTime, trip.departPeriod).valueOf() > now;

  // The one highlighted trip is the soonest future departure across every
  // active request, not merely the first card in the current tab.
  const nextBookingId = [...pending, ...accepted]
    .map((booking) => ({ booking, trip: findTrip(booking.tripId) }))
    .filter(
      (row): row is { booking: Booking; trip: Trip } =>
        row.trip !== undefined && isUpcoming(row.trip),
    )
    .sort((a, b) => departureKey(a.trip).localeCompare(departureKey(b.trip)))[0]?.booking.id;

  const activeRows = active
    .map((booking) => {
      const trip = findTrip(booking.tripId);
      return trip ? { booking, trip } : null;
    })
    .filter((row): row is { booking: Booking; trip: Trip } => Boolean(row))
    .sort((a, b) => {
      const aUpcoming = isUpcoming(a.trip);
      const bUpcoming = isUpcoming(b.trip);
      if (aUpcoming !== bUpcoming) return aUpcoming ? -1 : 1;
      const order = departureKey(a.trip).localeCompare(departureKey(b.trip));
      // Future departures read earliest-first; stale requests sink to the end.
      return aUpcoming ? order : -order;
    });

  activeRows.forEach(({ booking, trip }) => {
    rows.push({
      kind: "active",
      booking,
      trip,
      driver: drivers?.find((driver) => driver.id === trip.driverId) ?? trip.driver,
      // Exactly one future departure wears the "Next trip" ribbon.
      featured: booking.id === nextBookingId,
    });
  });

  if (all || tab === "completed") {
    for (const booking of completed) {
      const trip = findTrip(booking.tripId);
      if (trip) {
        rows.push({
          kind: "completed",
          booking,
          trip,
          driver: drivers?.find((driver) => driver.id === trip.driverId) ?? trip.driver,
        });
      }
    }
  }

  if (all || tab === "rejected") {
    for (const booking of rejected) {
      const trip = findTrip(booking.tripId);
      if (trip) rows.push({ kind: "rejected", booking, trip });
    }
  }

  if (all || tab === "cancelled") {
    for (const booking of cancelled) {
      const trip = findTrip(booking.tripId);
      if (trip) rows.push({ kind: "cancelled", booking, trip });
    }
  }

  return rows;
}

export function BookingRowItem({
  row,
  screen,
}: {
  row: BookingRow;
  screen: PassengerBookingsScreen;
}) {
  const { router } = screen;

  if (row.kind === "active") {
    return (
      <NextTripCard
        booking={row.booking}
        trip={row.trip}
        driver={row.driver}
        featured={row.featured}
        onPress={() =>
          router.push({ pathname: "/passenger/booking/[id]", params: { id: row.booking.id } })
        }
      />
    );
  }

  if (row.kind === "completed") {
    return (
      <CompletedBookingCard
        booking={row.booking}
        trip={row.trip}
        driver={row.driver}
        onReceipt={() =>
          router.push({ pathname: "/passenger/receipt/[id]", params: { id: row.booking.id } })
        }
        onRate={() =>
          router.push({ pathname: "/passenger/rate/[id]", params: { id: row.booking.id } })
        }
      />
    );
  }

  return (
    <CancelledBookingCard
      booking={row.booking}
      trip={row.trip}
      rejected={row.kind === "rejected"}
      onBookAgain={() =>
        router.navigate({
          pathname: "/passenger",
          params: { from: row.trip.from, to: row.trip.to, date: row.trip.date },
        })
      }
    />
  );
}

/** The one empty state the current option needs, or null to hide it. */
export function bookingEmptyState(screen: PassengerBookingsScreen) {
  const { t, router, tab, pending, accepted, rejected, completed, cancelled } = screen;

  if (tab === "pending" && pending.length === 0) {
    return (
      <EmptyState
        icon="schedule"
        title={t("bookings.statusPending")}
        description={t("bookings.emptyPending")}
      />
    );
  }

  if (tab === "accepted" && accepted.length === 0) {
    return (
      <EmptyState
        icon="check-circle"
        title={t("bookings.statusAccepted")}
        description={t("bookings.emptyAccepted")}
      />
    );
  }

  if (tab === "rejected" && rejected.length === 0) {
    return (
      <EmptyState
        icon="block"
        title={t("bookings.statusRejected")}
        description={t("bookings.emptyRejected")}
      />
    );
  }

  if (tab === "completed" && completed.length === 0) {
    return (
      <EmptyState
        icon="check-circle"
        title={t("bookings.tabCompleted")}
        description={t("bookings.emptyMessage")}
      />
    );
  }

  if (tab === "cancelled" && cancelled.length === 0) {
    return (
      <EmptyState
        icon="cancel"
        title={t("bookings.tabCancelled")}
        description={t("bookings.emptyCancelled")}
      />
    );
  }

  if (tab === "all" && pending.length + accepted.length + completed.length + rejected.length + cancelled.length === 0) {
    return (
      <EmptyState
        icon="confirmation-number"
        title={t("bookings.emptyTitle")}
        description={t("bookings.emptyMessage")}
        actionLabel={t("common.allTrips")}
        onAction={() => router.navigate("/passenger")}
      />
    );
  }

  return null;
}
