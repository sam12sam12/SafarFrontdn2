import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { PassengerHomeBanner } from "@/components/screensSections/PassengerHomeSections/PassengerHomeBanner";
import { PassengerHomeHeader } from "@/components/screensSections/PassengerHomeSections/PassengerHomeHeader";
import { PassengerSearchFilters } from "@/components/screensSections/PassengerHomeSections/PassengerSearchFilters";
import { PassengerSearchSheets } from "@/components/screensSections/PassengerHomeSections/PassengerSearchSheets";
import { PassengerTripResults } from "@/components/screensSections/PassengerHomeSections/PassengerTripResults";
import { HomeSkeleton } from "@/components/skeletons/PassengerSkeletons";
import { TripCardSkeleton } from "@/components/skeletons/TripCardSkeleton";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { LazyMountView } from "@/components/ui/LazyMountView";
import { Screen } from "@/components/ui/Screen";
import { Section } from "@/components/ui/Section";
import { usePassengerSearch } from "@/hooks/usePassengerSearch";
import { colors } from "@/utils/theme";

export default function PassengerHomeScreen() {
  const { t } = useTranslation();
  const search = usePassengerSearch();

  return (
    <Screen
      refreshing={search.refreshing}
      onRefresh={search.refresh}
      contentClassName="pb-8"
      header={<PassengerHomeHeader />}
    >
      {search.tripsQuery.isLoading && !search.tripsQuery.data ? (
        <HomeSkeleton />
      ) : (
        <View className="px-4">
          <PassengerHomeBanner />

          <Section title={t("common.allTrips")}>
            <PassengerSearchFilters search={search} />
            {/* the result list is the heavy part — the banner, filters and
             * guarantee card above stay mounted so the tab is usable at once */}
            {/* the wrapper is a flex child of the Section, so it has to carry
             * the same rhythm — otherwise the cards inside it stack flush */}
            <LazyMountView className="gap-3" placeholder={<TripCardSkeleton rows={2} />}>
              <PassengerTripResults search={search} />
            </LazyMountView>
          </Section>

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
        </View>
      )}

      <PassengerSearchSheets search={search} />
    </Screen>
  );
}
