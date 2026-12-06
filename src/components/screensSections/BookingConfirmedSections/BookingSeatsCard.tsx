import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { CheckoutSeatMap } from "@/components/screensSections/CheckoutSections/CheckoutSeatMap";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import type { Booking, Seat, Trip } from "@/lib/api/types";

/** Every shared car runs the same four positions, so a booking can draw the
 * whole cabin even when the seat map is not on screen. */
const SEAT_IDS = ["01", "02", "03", "04"];

/**
 * The cabin reduced to the seats this booking asked for — the same thumbnail
 * used on the fare card, so a passenger reading their request or ticket can
 * see which seats are theirs without decoding a list of numbers.
 */
export function BookingSeatsCard({ booking, trip }: { booking: Booking; trip: Trip }) {
  const { t } = useTranslation();
  const pending = booking.status === "new";

  const fare = (seatId: string) =>
    booking.passengers.find((passenger) => passenger.seat === seatId)?.price ??
    (seatId === "01" ? (trip.frontSeatPrice ?? trip.price) : trip.price);

  const seat = (id: string): Seat => ({
    id,
    status: "available",
    price: fare(id),
    legroom: id === "01",
  });

  const held = booking.seats.map(seat);
  const allSeats = SEAT_IDS.map(seat);

  return (
    <Card>
      <View className="flex-row items-center justify-between gap-2">
        <Text className="flex-1 text-base-lg font-bold text-text" numberOfLines={1}>
          {t("ticket.seatMapTitle")}
        </Text>
        <Badge
          label={pending ? t("bookings.statusPending") : t("bookings.statusAccepted")}
          tone={pending ? "amber" : "green"}
          icon={pending ? "schedule" : "check-circle"}
          compact
        />
      </View>

      <CheckoutSeatMap seats={held} allSeats={allSeats} />

      <Text className="text-2xs text-muted mt-2 leading-4 text-center">
        {pending ? t("ticket.seatMapPending") : t("ticket.seatMapConfirmed")}
      </Text>
    </Card>
  );
}
