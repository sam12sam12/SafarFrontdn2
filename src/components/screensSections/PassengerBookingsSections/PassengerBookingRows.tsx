import { CancelledBookingCard } from "@/components/passenger/CancelledBookingCard";
import { CompletedBookingCard } from "@/components/passenger/CompletedBookingCard";
import { NextTripCard } from "@/components/passenger/NextTripCard";
import { EmptyState } from "@/components/ui/EmptyState";
import type { PassengerBookingsScreen } from "@/hooks/usePassengerBookings";
import type { Booking, Driver, Trip } from "@/lib/api/types";

/** One row of the bookings list. The highlighted next trip is its own row kind
 * so FlashList can recycle the three card shapes separately. */
export type BookingRow =
  | { kind: "next"; booking: Booking; trip: Trip; driver?: Driver }
  | { kind: "completed"; booking: Booking; trip: Trip; driver?: Driver }
  | { kind: "cancelled"; booking: Booking; trip: Trip };

export function toBookingRows(screen: PassengerBookingsScreen): BookingRow[] {
  const rows: BookingRow[] = [];
  const { next, nextTrip, nextDriver, completed, cancelled, findTrip, drivers } = screen;

  if (screen.nextTab && next && nextTrip) {
    rows.push({ kind: "next", booking: next, trip: nextTrip, driver: nextDriver });
  }

  if (screen.showCompleted) {
    for (const booking of completed) {
      const trip = findTrip(booking.tripId);
      if (trip) {
        rows.push({
          kind: "completed",
          booking,
          trip,
          driver: drivers?.find((driver) => driver.id === trip.driverId),
        });
      }
    }
  }

  if (screen.showCancelled) {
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

  if (row.kind === "next") {
    return (
      <NextTripCard
        booking={row.booking}
        trip={row.trip}
        driver={row.driver}
        onPress={() =>
          router.push({ pathname: "/passenger/trip/[id]", params: { id: row.trip.id } })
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
      onBookAgain={() => router.push("/passenger")}
    />
  );
}

/** The one empty state the current tab needs, or null to hide it. */
export function bookingEmptyState(screen: PassengerBookingsScreen) {
  const { t, router, tab, next, completed, cancelled, nextTab } = screen;

  if (tab === "cancelled" && cancelled.length === 0) {
    return (
      <EmptyState
        icon="cancel"
        title={t("bookings.tabCancelled")}
        description={t("bookings.emptyCancelled")}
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

  if (nextTab && !next) {
    return (
      <EmptyState
        icon="confirmation-number"
        title={t("bookings.emptyTitle")}
        description={t("bookings.emptyMessage")}
        actionLabel={t("common.allTrips")}
        onAction={() => router.push("/passenger")}
      />
    );
  }

  return null;
}
