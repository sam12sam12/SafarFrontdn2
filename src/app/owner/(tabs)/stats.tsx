import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { OwnerStatsMix } from "@/components/screensSections/OwnerStatsSections/OwnerStatsMix";
import { OwnerStatsOperations } from "@/components/screensSections/OwnerStatsSections/OwnerStatsOperations";
import { OwnerStatsSummary } from "@/components/screensSections/OwnerStatsSections/OwnerStatsSummary";
import { OwnerStatsTopDrivers } from "@/components/screensSections/OwnerStatsSections/OwnerStatsTopDrivers";
import { OwnerStatsTrend } from "@/components/screensSections/OwnerStatsSections/OwnerStatsTrend";
import { StatsPeriodPicker } from "@/components/screensSections/OwnerStatsSections/StatsPeriodPicker";
import { OwnerStatsSkeleton } from "@/components/skeletons/OwnerSkeletons";
import { AppHeader } from "@/components/ui/AppHeader";
import { LazyMountView } from "@/components/ui/LazyMountView";
import { Screen } from "@/components/ui/Screen";
import { useOwnerStatsOverview } from "@/hooks/useOwnerStatsOverview";

export default function OwnerStatsScreen() {
  const { t } = useTranslation();
  const overview = useOwnerStatsOverview();

  const header = (
    <AppHeader
      title={t("owner.statsTitle")}
      subtitle={t("owner.statsSubtitle")}
      showBack={false}
      right={<StatsPeriodPicker range={overview.range} onChange={overview.setRange} />}
    />
  );

  if (overview.statsQuery.isLoading) {
    return (
      <Screen contentClassName="pb-8" header={header}>
        <OwnerStatsSkeleton />
      </Screen>
    );
  }

  return (
    <Screen
      contentClassName="pb-8"
      header={header}
      refreshing={overview.refreshing}
      onRefresh={overview.refresh}
    >
      <View className="px-4">
        <OwnerStatsSummary overview={overview} />
        <LazyMountView>
          <OwnerStatsTrend overview={overview} />
          <OwnerStatsOperations overview={overview} />
          <OwnerStatsMix overview={overview} />
          <OwnerStatsTopDrivers overview={overview} />
        </LazyMountView>
      </View>
    </Screen>
  );
}
