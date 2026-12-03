import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { OwnerStatsBreakdown } from "@/components/screensSections/OwnerStatsSections/OwnerStatsBreakdown";
import { OwnerStatsLiveBoard } from "@/components/screensSections/OwnerStatsSections/OwnerStatsLiveBoard";
import { OwnerStatsSummary } from "@/components/screensSections/OwnerStatsSections/OwnerStatsSummary";
import { OwnerStatsTopDrivers } from "@/components/screensSections/OwnerStatsSections/OwnerStatsTopDrivers";
import { OwnerStatsSkeleton } from "@/components/skeletons/OwnerSkeletons";
import { AppHeader } from "@/components/ui/AppHeader";
import { HeaderIcon } from "@/components/ui/HeaderIcon";
import LazyMountView from "@/components/ui/LazyMountView";
import { Screen } from "@/components/ui/Screen";
import { showToast } from "@/components/ui/Toast";
import { useOwnerStatsOverview } from "@/hooks/useOwnerStatsOverview";

export default function OwnerStatsScreen() {
  const { t } = useTranslation();
  const overview = useOwnerStatsOverview();

  const header = (
    <AppHeader
      title={t("owner.statsTitle")}
      subtitle={t("owner.statsSubtitle")}
      showBack={false}
      right={
        <HeaderIcon
          icon="file-download"
          accessibilityLabel={t("owner.download")}
          onPress={() => showToast("info", t("owner.download"), t("owner.mockDisclaimer"))}
        />
      }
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

        {/* The range switch and the hero stay up; the rest of the report
            mounts once the tab has settled. */}
        <LazyMountView>
          <OwnerStatsLiveBoard overview={overview} />
          <OwnerStatsBreakdown overview={overview} />
          <OwnerStatsTopDrivers overview={overview} />
        </LazyMountView>
      </View>
    </Screen>
  );
}
