import { CancelledBookingCard } from "@/components/passenger/CancelledBookingCard";
import { CompletedBookingCard } from "@/components/passenger/CompletedBookingCard";
import { Section } from "@/components/ui/Section";
import type { PassengerBookingsScreen } from "@/hooks/usePassengerBookings";

export function CompletedBookingsSection({ screen }: { screen: PassengerBookingsScreen }) {
  const { t, router, drivers, completed, findTrip } = screen;

  if (completed.length === 0) return null;

  return (
    <Section className="mt-0" title={t("bookings.tabCompleted")}>
      {completed.map((booking) => {
        const trip = findTrip(booking.tripId);
        if (!trip) return null;
        return (
          <CompletedBookingCard
            key={booking.id}
            booking={booking}
            trip={trip}
            driver={drivers?.find((driver) => driver.id === trip.driverId)}
            onReceipt={() =>
              router.push({ pathname: "/passenger/receipt/[id]", params: { id: booking.id } })
            }
            onRate={() =>
              router.push({ pathname: "/passenger/rate/[id]", params: { id: booking.id } })
            }
          />
        );
      })}
    </Section>
  );
}

export function CancelledBookingsSection({ screen }: { screen: PassengerBookingsScreen }) {
  const { t, router, cancelled, findTrip } = screen;

  if (cancelled.length === 0) return null;

  return (
    <Section className="mt-0" title={t("bookings.tabCancelled")}>
      {cancelled.map((booking) => {
        const trip = findTrip(booking.tripId);
        if (!trip) return null;
        return (
          <CancelledBookingCard
            key={booking.id}
            booking={booking}
            trip={trip}
            onBookAgain={() => router.push("/passenger")}
          />
        );
      })}
    </Section>
  );
}
