import { Text, View } from "react-native";

import { RouteTimeline } from "@/components/passenger/RouteTimeline";
import { Card } from "@/components/ui/Card";
import type { DriverTripDetailScreen } from "@/hooks/useDriverTripDetail";

export function DriverTripMilestonesCard({ screen }: { screen: DriverTripDetailScreen }) {
  const { t, done, stops } = screen;

  return (
    <Card>
      <View className="flex-row items-center justify-between mb-1">
        <Text className="text-lg font-bold text-text">{t("trip.milestones")}</Text>
        <Text className="text-sm font-semibold text-primary">
          {done ? t("trip.completed") : t("driver.timetable")}
        </Text>
      </View>
      <RouteTimeline stops={stops} />
    </Card>
  );
}
