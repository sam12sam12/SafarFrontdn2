import { useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { DriverCaptainCard } from "@/components/screensSections/PassengerDriverSections/DriverCaptainCard";
import { DriverComplianceCard } from "@/components/screensSections/PassengerDriverSections/DriverComplianceCard";
import { DriverContactCard } from "@/components/screensSections/PassengerDriverSections/DriverContactCard";
import { DriverReviewsCard } from "@/components/screensSections/PassengerDriverSections/DriverReviewsCard";
import { DriverVehicleCard } from "@/components/screensSections/PassengerDriverSections/DriverVehicleCard";
import { DriverDetailsSkeleton as DriverSkeleton } from "@/components/skeletons/PassengerSkeletons";
import { AppHeader } from "@/components/ui/AppHeader";
import { Icon } from "@/components/ui/Icon";
import { Screen } from "@/components/ui/Screen";
import { useDriverQuery } from "@/lib/queries/driversQueries";
import { colors } from "@/utils/theme";

export default function DriverDetailsScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const driverQuery = useDriverQuery(id);
  const { data: driver } = driverQuery;

  const reviews = driver?.reviews ?? (driver?.review ? [driver.review] : []);
  const reviewCount = driver?.reviewCount ?? reviews.length;

  return (
    <Screen
      contentClassName="pb-10"
      refreshing={driverQuery.isRefetching}
      onRefresh={driverQuery.refetch}
    >
      <AppHeader title={t("driverDetails.title")} />

      {driverQuery.isLoading || !driver ? (
        <DriverSkeleton />
      ) : (
        <View className="px-4">
          <DriverCaptainCard driver={driver} reviewCount={reviewCount} />
          <DriverVehicleCard driver={driver} />
          <DriverContactCard driver={driver} />
          <DriverComplianceCard driver={driver} />
          <DriverReviewsCard reviews={reviews} driverName={driver.name} />

          <View className="flex-row items-center justify-center gap-1.5 mt-5">
            <Icon name="shield" size={13} color={colors.muted} />
            <Text className="text-sm text-muted text-center">{t("driverDetails.footer")}</Text>
          </View>
        </View>
      )}
    </Screen>
  );
}
