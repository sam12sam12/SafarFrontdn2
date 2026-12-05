import { Text, View } from "react-native";

import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { ProgressTrack } from "@/components/ui/Progress";
import type { TrackingDetail } from "@/hooks/useTrackingDetail";
import { colors } from "@/utils/theme";

export function TrackingStatusCard({ detail }: { detail: TrackingDetail }) {
  const { t, trip, progress } = detail;

  if (!trip) return null;

  return (
    <Card>
      <View className="flex-row items-start justify-between">
        <View>
          <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted">
            {t("tracking.scheduledArrival")}
          </Text>
          <View className="flex-row items-baseline gap-1.5 mt-1">
            <Text className="text-3xl font-bold text-primary">
              {trip.arriveTime} {trip.arrivePeriod}
            </Text>
          </View>
        </View>
        {/* No GPS feed exists: this is a schedule estimate, and says so. */}
        <Badge label={t("tracking.estimated")} tone="slate" icon="schedule" />
      </View>

      <ProgressTrack value={progress} showDot className="mt-4" height="base" />

      <View className="flex-row items-center justify-between mt-2">
        <View>
          <Text className="text-sm font-semibold text-text">
            {t(`common.${trip.from.toLowerCase()}`)}
          </Text>
          <Text className="text-2xs text-muted">
            {trip.departTime} {trip.departPeriod}
          </Text>
        </View>
        <Text className="text-sm font-semibold text-primary">
          {t("tracking.percentComplete", { pct: progress })}
        </Text>
        <View className="items-end">
          <Text className="text-sm font-semibold text-text">
            {t(`common.${trip.to.toLowerCase()}`)}
          </Text>
          <Text className="text-2xs text-muted">
            {trip.arriveTime} {trip.arrivePeriod}
          </Text>
        </View>
      </View>

      <View className="flex-row items-start gap-2 mt-3 rounded-base bg-elevated border border-secBorder px-3 py-2.5">
        <Icon name="location-on" size={16} color={colors.primary} />
        <View className="flex-1">
          <Text className="text-sm text-secText">
            {trip.locationLabel ??
              t("tracking.approxLocation", { city: t(`common.${trip.to.toLowerCase()}`) })}
          </Text>
          <Text className="text-2xs text-muted mt-0.5">{t("tracking.scheduleBasis")}</Text>
        </View>
      </View>
    </Card>
  );
}
