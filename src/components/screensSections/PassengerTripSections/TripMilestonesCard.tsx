import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { RouteTimeline } from "@/components/passenger/RouteTimeline";
import { Card } from "@/components/ui/Card";
import type { StopState } from "@/hooks/useTripDetail";

type Stop = { city: string; time: string; state: StopState; note?: string };

/** The Kandahar · Qalat · Ghazni · Kabul strip, labelled by the trip's state. */
export function TripMilestonesCard({
  stops,
  live,
  done,
}: {
  stops: Stop[];
  live: boolean;
  done: boolean;
}) {
  const { t } = useTranslation();

  return (
    <Card>
      <View className="flex-row items-center justify-between mb-1">
        <Text className="text-lg font-bold text-text">{t("trip.milestones")}</Text>
        <Text className="text-sm font-semibold text-primary">
          {live ? t("trip.liveLog") : done ? t("trip.completed") : t("trip.scheduled")}
        </Text>
      </View>
      <RouteTimeline stops={stops} />
    </Card>
  );
}
