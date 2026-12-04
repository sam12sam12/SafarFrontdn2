import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { PassengerHomeBanner } from "@/components/screensSections/PassengerHomeSections/PassengerHomeBanner";
import { PassengerSearchFilters } from "@/components/screensSections/PassengerHomeSections/PassengerSearchFilters";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Section } from "@/components/ui/Section";
import type { PassengerSearch } from "@/hooks/usePassengerSearch";
import { colors } from "@/utils/theme";

/** Screen chrome: the "All Trips" title and the search filters. Pinned above
 * the list, so the controls the page is built around never scroll away. */
export function PassengerHomeFiltersHeader({ search }: { search: PassengerSearch }) {
  const { t } = useTranslation();

  return (
    <View className="px-4">
      <Section title={t("common.allTrips")} className="mt-2">
        <PassengerSearchFilters search={search} />
      </Section>
    </View>
  );
}

/** The boarding-pass banner scrolls with the results — it is content, not
 * chrome, and it is 200px tall. */
export function PassengerHomeListHeader() {
  return (
    <View className="px-4">
      <PassengerHomeBanner />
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
