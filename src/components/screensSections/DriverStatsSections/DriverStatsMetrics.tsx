import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Card } from "@/components/ui/Card";
import type { DriverStats } from "@/lib/api/types";
import { formatNumber } from "@/lib/format";

export function DriverStatsMetrics({ stats }: { stats: DriverStats }) {
  const { t } = useTranslation();

  return (
    <>
      <View className="flex-row gap-2 mt-3">
        <Metric label={t("driver.metricTrips")} value={String(stats.trips)} />
        <Metric label={t("driver.metricPassengers")} value={String(stats.passengers)} />
        <Metric label={t("driver.metricKm")} value={formatNumber(stats.km)} />
      </View>
      <View className="flex-row gap-2 mt-2">
        <Metric label={t("driver.metricHours")} value={String(stats.hours)} />
        <Metric label={t("driver.metricRating")} value={`${stats.rating.toFixed(1)} ★`} />
        <Metric
          label={t("driver.metricCompletion")}
          value={`${stats.completionPct}%`}
          valueClass="text-success"
        />
      </View>
    </>
  );
}

function Metric({
  label,
  value,
  valueClass = "text-text",
}: {
  label: string;
  value: string;
  valueClass?: string;
}) {
  return (
    <Card className="flex-1 px-3 py-2.5" flat>
      <Text className="text-2xs font-bold uppercase tracking-[0.6px] text-muted" numberOfLines={1}>
        {label}
      </Text>
      <Text className={`text-xl font-bold mt-1 ${valueClass}`} numberOfLines={1}>
        {value}
      </Text>
    </Card>
  );
}
