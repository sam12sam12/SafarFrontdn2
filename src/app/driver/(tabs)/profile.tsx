import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { DriverProfileDetailsCard } from "@/components/screensSections/DriverProfileSections/DriverProfileDetailsCard";
import { DriverProfileDocumentsCard } from "@/components/screensSections/DriverProfileSections/DriverProfileDocumentsCard";
import { DriverProfileFooter } from "@/components/screensSections/DriverProfileSections/DriverProfileFooter";
import { DriverProfileHeaderCard } from "@/components/screensSections/DriverProfileSections/DriverProfileHeaderCard";
import { DriverProfileHelpSection } from "@/components/screensSections/DriverProfileSections/DriverProfileHelpSection";
import { DriverProfileReviewCard } from "@/components/screensSections/DriverProfileSections/DriverProfileReviewCard";
import { DriverProfileVehicleCard } from "@/components/screensSections/DriverProfileSections/DriverProfileVehicleCard";
import { DriverProfileSkeleton } from "@/components/skeletons/DriverSkeletons";
import { AppHeader } from "@/components/ui/AppHeader";
import { HeaderIcon } from "@/components/ui/HeaderIcon";
import { Screen } from "@/components/ui/Screen";
import { DRIVER_ID } from "@/lib/driverSession";
import { useDriverQuery } from "@/lib/queries/driversQueries";

export default function DriverProfileScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const driverQuery = useDriverQuery(DRIVER_ID);
  const { data: driver, isLoading } = driverQuery;

  const header = (
    <AppHeader
      title={t("driver.profile")}
      subtitle={t("driver.portal")}
      showBack={false}
      right={
        <HeaderIcon
          icon="edit"
          accessibilityLabel={t("driver.editProfile")}
          onPress={() => router.push("/driver/edit-profile")}
        />
      }
    />
  );

  if (isLoading || !driver) {
    return (
      <Screen contentClassName="pb-8" header={header}>
        <DriverProfileSkeleton />
      </Screen>
    );
  }

  return (
    <Screen
      contentClassName="pb-8"
      header={header}
      refreshing={driverQuery.isRefetching}
      onRefresh={() => driverQuery.refetch()}
    >
      <View className="px-4">
        <DriverProfileHeaderCard driver={driver} />
        <DriverProfileDetailsCard driver={driver} />
        <DriverProfileVehicleCard driver={driver} />
        <DriverProfileDocumentsCard driver={driver} />
        <DriverProfileReviewCard driver={driver} onPress={() => router.push("/driver/reviews")} />
        <DriverProfileHelpSection />
        <DriverProfileFooter />
      </View>
    </Screen>
  );
}
