import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { AboutAgencyCard } from "@/components/screensSections/AboutSections/AboutAgencyCard";
import {
  AboutComplianceCard,
  AboutConnectCard,
} from "@/components/screensSections/AboutSections/AboutComplianceCard";
import { AboutHeroCard, AboutValuesCards } from "@/components/screensSections/AboutSections/AboutHeroCard";
import { AppHeader } from "@/components/ui/AppHeader";
import { Badge } from "@/components/ui/Badge";
import { Screen } from "@/components/ui/Screen";

export default function AboutScreen() {
  const { t } = useTranslation();

  return (
    <Screen contentClassName="pb-10">
      <AppHeader title={t("about.title")} />

      <View className="px-4 gap-3">
        <AboutHeroCard />
        <AboutValuesCards />
        <AboutAgencyCard />
        <AboutComplianceCard />
        <AboutConnectCard />

        <View className="items-center gap-1">
          <Badge label={t("about.network")} tone="slate" compact />
          <Text className="text-sm text-muted">{t("about.version")}</Text>
        </View>
      </View>
    </Screen>
  );
}
