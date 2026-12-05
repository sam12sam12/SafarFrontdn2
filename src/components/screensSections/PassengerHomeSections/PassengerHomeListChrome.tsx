import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { PassengerDateStrip } from "@/components/screensSections/PassengerHomeSections/PassengerDateStrip";
import { PassengerHomeBanner } from "@/components/screensSections/PassengerHomeSections/PassengerHomeBanner";
import { PassengerSearchFilters } from "@/components/screensSections/PassengerHomeSections/PassengerSearchFilters";
import { AppButton } from "@/components/ui/AppButton";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { Section } from "@/components/ui/Section";
import type { PassengerSearch } from "@/hooks/usePassengerSearch";
import { colors } from "@/utils/theme";

/** The page body, in reading order: the boarding-pass banner leads, then the
 * "All Trips" title and the filters, then the results. All of it scrolls — only
 * the brand bar above it stays pinned. */
export function PassengerHomeListHeader({ search }: { search: PassengerSearch }) {
  const { t } = useTranslation();

  return (
    <>
      <PassengerHomeBanner />
      <Section title={t("common.allTrips")} className="mt-5 mb-3">
        <PassengerSearchFilters search={search} />
        <PassengerDateStrip search={search} />
        <View className="flex-row items-center justify-between mt-3">
          <Text className="text-sm font-semibold text-secText">
            {t("search.results", { count: search.results.length })}
          </Text>
          {search.anyFilterActive ? (
            <Text className="text-xs text-primary font-semibold">{t("search.filtersApplied")}</Text>
          ) : null}
        </View>
      </Section>
    </>
  );
}

/** Empty results always offer a next move: another day or clearing filters. */
export function PassengerHomeEmpty({ search }: { search: PassengerSearch }) {
  const { t } = useTranslation();

  return (
    <Card className="py-2">
      <EmptyState
        icon="search-off"
        title={t("search.emptyTitle")}
        description={t("search.emptyMessage")}
      />
      <View className="flex-row gap-2 px-4 pb-2">
        <AppButton
          label={t("search.tryTomorrow")}
          variant="secondary"
          size="sm"
          icon="event"
          iconPosition="left"
          className="flex-1"
          onPress={search.tryTomorrow}
        />
        {search.anyFilterActive ? (
          <AppButton
            label={t("search.clearFilters")}
            variant="ghost"
            size="sm"
            className="flex-1"
            onPress={search.clearAllFilters}
          />
        ) : null}
      </View>
    </Card>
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
