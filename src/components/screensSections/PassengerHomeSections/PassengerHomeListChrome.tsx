import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { PassengerHomeBanner } from "@/components/screensSections/PassengerHomeSections/PassengerHomeBanner";
import { PassengerSearchFilters } from "@/components/screensSections/PassengerHomeSections/PassengerSearchFilters";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Section } from "@/components/ui/Section";
import type { PassengerSearch } from "@/hooks/usePassengerSearch";
import { colors } from "@/utils/theme";

/** Everything above the first departure: the hero banner, the section title and
 * the search filters. Rendered as the list header so it scrolls away with the
 * results instead of sitting outside the virtualized list. */
export function PassengerHomeListHeader({ search }: { search: PassengerSearch }) {
  const { t } = useTranslation();

  return (
    <View className="pt-1">
      <PassengerHomeBanner />

      <Section title={t("common.allTrips")}>
        <PassengerSearchFilters search={search} />
      </Section>
    </View>
  );
}

/** The agency guarantee under the last result. */
export function PassengerHomeListFooter() {
  const { t } = useTranslation();

  return (
    <Card flat className="mt-3 rounded-lg bg-disable border-transparent flex-row items-center gap-3 p-3.5">
      <View className="w-10 h-10 rounded-full bg-text items-center justify-center">
        <Icon name="account-balance" size={19} color={colors.onPrimary} />
      </View>
      <View className="flex-1">
        <Text className="text-base-lg font-bold text-text">{t("search.guaranteeTitle")}</Text>
        <Text className="text-sm text-secText mt-0.5" numberOfLines={1}>
          {t("search.guaranteeSub")}
        </Text>
      </View>
    </Card>
  );
}
