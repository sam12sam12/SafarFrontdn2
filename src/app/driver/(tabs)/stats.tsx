import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { DriverStatsBreakdowns } from "@/components/screensSections/DriverStatsSections/DriverStatsBreakdowns";
import { DriverStatsHero } from "@/components/screensSections/DriverStatsSections/DriverStatsHero";
import { DriverStatsMetrics } from "@/components/screensSections/DriverStatsSections/DriverStatsMetrics";
import { DriverStatsPayouts } from "@/components/screensSections/DriverStatsSections/DriverStatsPayouts";
import { DriverStatsTripsCard } from "@/components/screensSections/DriverStatsSections/DriverStatsTripsCard";
import { DriverStatsSkeleton } from "@/components/skeletons/DriverSkeletons";
import { AppButton } from "@/components/ui/AppButton";
import { AppHeader } from "@/components/ui/AppHeader";
import { Screen } from "@/components/ui/Screen";
import { Segmented, type SegmentOption } from "@/components/ui/Segmented";
import { showToast } from "@/components/ui/Toast";
import { useDriverStats } from "@/hooks/useDriverStats";
import { formatNumber } from "@/lib/format";
import type { StatsRange } from "@/lib/queries/statsQueries";

export default function DriverStatsScreen() {
  const { t } = useTranslation();
  const { range, setRange, statsQuery, stats } = useDriverStats();

  const options: SegmentOption<StatsRange>[] = [
    { label: t("driver.range.week"), value: "week" },
    { label: t("driver.range.month"), value: "month" },
    { label: t("driver.range.year"), value: "year" },
  ];

  const header = (
    <AppHeader
      title={t("driver.statsTitle")}
      subtitle={t("driver.statsKicker")}
      showBack={false}
      right={
        <AppButton
          label={t("driver.statement")}
          onPress={() => showToast("info", t("driver.statement"), t("driver.statementBody"))}
          variant="secondary"
          size="xs"
          pill
          icon="receipt-long"
          iconPosition="left"
        />
      }
    />
  );

  if (statsQuery.isLoading || !stats) {
    return (
      <Screen contentClassName="pb-8" header={header}>
        <DriverStatsSkeleton />
      </Screen>
    );
  }

  const period = stats.monthLabel.toUpperCase().replace(" · ", " • ");

  return (
    <Screen
      contentClassName="pb-8"
      header={header}
      refreshing={statsQuery.isRefetching}
      onRefresh={() => statsQuery.refetch()}
    >
      <View className="px-4">
        <Segmented
          options={options}
          value={range}
          onChange={(value) => setRange(value as StatsRange)}
          compact
        />

        <DriverStatsHero stats={stats} period={period} />
        <DriverStatsMetrics stats={stats} />
        <DriverStatsTripsCard weekly={stats.weekly} trips={stats.trips} />
        <DriverStatsBreakdowns byDirection={stats.byDirection} byService={stats.byService} />
        <DriverStatsPayouts payouts={stats.payouts} />

        <Text className="text-xs text-muted text-center mt-4">
          {t("driver.lifetime", {
            trips: stats.lifetimeTrips,
            km: formatNumber(stats.lifetimeKm),
          })}
        </Text>
      </View>
    </Screen>
  );
}
