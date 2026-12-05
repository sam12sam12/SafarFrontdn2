import { useTranslation } from "react-i18next";
import { View } from "react-native";

import {
  DriverStatementPayouts,
  DriverStatementSummary,
} from "@/components/screensSections/DriverStatsSections/DriverStatementSections";
import { AppHeader } from "@/components/ui/AppHeader";
import { Screen } from "@/components/ui/Screen";
import { useDriverStatsQuery } from "@/lib/queries/statsQueries";

export default function DriverStatementScreen() {
  const { t } = useTranslation();
  const { data: stats } = useDriverStatsQuery("month");

  return (
    <Screen contentClassName="pb-10">
      <AppHeader title={t("driver.statementPage.title")} subtitle={t("driver.statementPage.subtitle")} />
      {!stats ? null : (
        <View className="px-4 gap-3">
          <DriverStatementSummary stats={stats} />
          <DriverStatementPayouts payouts={stats.payouts} />
        </View>
      )}
    </Screen>
  );
}
