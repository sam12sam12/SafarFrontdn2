import { Text, View } from "react-native";

import { CabinManifest } from "@/components/trip/CabinManifest";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import type { DriverTripDetailScreen } from "@/hooks/useDriverTripDetail";

export function DriverTripCabinCard({ screen }: { screen: DriverTripDetailScreen }) {
  const { t, trip, seats, bookings, driver } = screen;

  if (!trip) return null;

  return (
    <Card>
      <View className="flex-row items-center justify-between gap-2">
        <View className="flex-1">
          <Text className="text-lg font-bold text-text">{t("owner.seatsHeading")}</Text>
        </View>
        <Badge
          label={t("driver.bookedOf", { booked: trip.seatsBooked, total: trip.seatsTotal })}
          tone="blue"
          icon="groups"
          compact
        />
      </View>

      <CabinManifest seats={seats ?? []} bookings={bookings} driverName={driver?.name} />

      <View className="flex-row items-center justify-around rounded-full bg-elevated border border-secBorder py-2">
        <Legend tone="open" label={t("owner.seatOpenShort")} />
        <Legend tone="reserved" label={t("seats.reserved")} />
      </View>
    </Card>
  );
}

function Legend({ tone, label }: { tone: "open" | "reserved"; label: string }) {
  return (
    <View className="flex-row items-center gap-1.5">
      <View
        className={
          tone === "open"
            ? "w-2.5 h-2.5 rounded-[2px] bg-card border border-border"
            : "w-2.5 h-2.5 rounded-[2px] bg-disable border border-secBorder"
        }
      />
      <Text className="text-2xs font-semibold text-secText">{label}</Text>
    </View>
  );
}
