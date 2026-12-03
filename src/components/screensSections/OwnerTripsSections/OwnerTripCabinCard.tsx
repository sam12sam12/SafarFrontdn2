import { Text, View } from "react-native";

import { CabinManifest } from "@/components/trip/CabinManifest";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import type { OwnerTripDetailScreen } from "@/hooks/useOwnerTripDetail";
import { cn } from "@/utils/cn";

export function OwnerTripCabinCard({ screen }: { screen: OwnerTripDetailScreen }) {
  const { t, trip, seats, tripBookings, driver, bookedSeats, openEdit, openBooking } = screen;

  if (!trip) return null;

  return (
    <Card className="p-4">
      <View className="flex-row items-center justify-between">
        <View className="flex-1">
          <Text className="text-lg font-bold text-text">{t("owner.seatsHeading")}</Text>
          <Text className="text-xs text-secText mt-0.5">{t("owner.tapSeat")}</Text>
        </View>
        <Badge
          label={t("owner.seatsBookedOf", { booked: bookedSeats, total: trip.seatsTotal })}
          tone="blue"
          icon="groups"
          compact
        />
      </View>

      <CabinManifest
        seats={seats ?? []}
        bookings={tripBookings}
        driverName={driver?.name}
        onSeatPress={(_seat, booking) => {
          if (booking) {
            openBooking(booking.id);
          } else {
            openEdit();
          }
        }}
      />

      <View className="flex-row items-center justify-around rounded-full bg-elevated border border-secBorder py-2">
        <SeatLegend tone="bg-card border border-border" label={t("owner.seatOpenShort")} />
        <SeatLegend tone="bg-disable border border-secBorder" label={t("seats.reserved")} />
      </View>
    </Card>
  );
}

function SeatLegend({ tone, label }: { tone: string; label: string }) {
  return (
    <View className="flex-row items-center gap-1">
      <View className={cn("w-2.5 h-2.5 rounded-[2px]", tone)} />
      <Text className="text-2xs font-semibold text-secText">{label}</Text>
    </View>
  );
}
