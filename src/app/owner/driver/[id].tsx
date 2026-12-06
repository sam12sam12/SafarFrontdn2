import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { OwnerDriverDocumentsCard } from "@/components/screensSections/OwnerDriverSections/OwnerDriverDocumentsCard";
import { OwnerDriverHeader } from "@/components/screensSections/OwnerDriverSections/OwnerDriverHeader";
import { OwnerDriverHeroCard } from "@/components/screensSections/OwnerDriverSections/OwnerDriverHeroCard";
import { OwnerDriverMonthCard } from "@/components/screensSections/OwnerDriverSections/OwnerDriverMonthCard";
import { OwnerDriverTripsCard } from "@/components/screensSections/OwnerDriverSections/OwnerDriverTripsCard";
import { OwnerDriverProfileSkeleton } from "@/components/skeletons/OwnerSkeletons";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen } from "@/components/ui/Screen";
import { useOwnerDriverProfile } from "@/hooks/useOwnerDriverProfile";

export default function OwnerDriverProfileScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const profile = useOwnerDriverProfile(id);

  if (profile.driverQuery.isLoading) {
    return (
      <Screen contentClassName="pb-8">
        <View className="px-4 pt-3">
          <Text className="text-xl font-bold text-text">{t("owner.driverProfileTitle")}</Text>
        </View>
        <OwnerDriverProfileSkeleton />
      </Screen>
    );
  }

  if (!profile.driver) {
    return (
      <Screen contentClassName="pb-8">
        <View className="px-4 pt-3">
          <Text className="text-xl font-bold text-text">{t("owner.driverProfileTitle")}</Text>
        </View>
        <EmptyState
          icon="person-off"
          title={t("owner.driverNotFound")}
          description={t("owner.driverNotFoundBody")}
          actionLabel={t("owner.driversTitle")}
          onAction={() => router.dismissTo("/owner/drivers")}
        />
      </Screen>
    );
  }

  return (
    <Screen
      contentClassName="pb-8"
      refreshing={profile.driverQuery.isRefetching}
      onRefresh={() => profile.driverQuery.refetch()}
    >
      <OwnerDriverHeader profile={profile} />

      <View className="px-4 gap-3">
        <OwnerDriverHeroCard profile={profile} />
        <OwnerDriverMonthCard profile={profile} />
        <OwnerDriverTripsCard profile={profile} />
        <OwnerDriverDocumentsCard profile={profile} />
      </View>
    </Screen>
  );
}
