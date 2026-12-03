import { useRouter } from "expo-router";
import { Text, View } from "react-native";

import { CabinManifest } from "@/components/trip/CabinManifest";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import type { useOwnerBookingDetail } from "@/hooks/useOwnerBookingDetail";
import { cn } from "@/utils/cn";

function SeatLegend({ tone, label }: { tone: string; label: string }) {
  return (
    <View className="flex-row items-center gap-1">
      <View className={cn("w-2.5 h-2.5 rounded-[2px]", tone)} />
      <Text className="text-2xs font-semibold text-secText">{label}</Text>
    </View>
  );
}

/** The car and everyone on it — the same cabin the trip screen shows. */
export function BookingCabinCard({ detail }: { detail: ReturnType<typeof useOwnerBookingDetail> }) {
  const router = useRouter();
  const { t, booking, trip, driver, tripSeats, bookedCount, tripBookings } = detail;
  if (!booking) return null;

  return (
    <Card className="p-4">
      <View className="flex-row items-center justify-between gap-2">
        <View className="flex-1">
          <Text className="text-lg font-bold text-text">{t("owner.seatsHeading")}</Text>
          <Text className="text-xs text-secText mt-0.5">{t("owner.seatMapHint")}</Text>
        </View>
        <Badge
          label={t("owner.seatsBookedOf", { booked: bookedCount, total: trip?.seatsTotal ?? 4 })}
          tone="blue"
          icon="groups"
          compact
        />
      </View>

      <CabinManifest
        seats={tripSeats}
        bookings={tripBookings}
        driverName={driver?.name}
        onSeatPress={(_seat, other) => {
          if (other && other.id !== booking.id) {
            router.push({ pathname: "/owner/booking/[id]", params: { id: other.id } });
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
