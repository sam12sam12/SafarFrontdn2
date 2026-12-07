import { useRouter } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { DriverProfileDetailsCard } from "@/components/screensSections/DriverProfileSections/DriverProfileDetailsCard";
import { DriverProfileDocumentsCard } from "@/components/screensSections/DriverProfileSections/DriverProfileDocumentsCard";
import { DriverProfileFooter } from "@/components/screensSections/DriverProfileSections/DriverProfileFooter";
import { DriverProfileGeneralCard } from "@/components/screensSections/DriverProfileSections/DriverProfileGeneralCard";
import { DriverProfileHeaderCard } from "@/components/screensSections/DriverProfileSections/DriverProfileHeaderCard";
import { DriverProfileHelpSection } from "@/components/screensSections/DriverProfileSections/DriverProfileHelpSection";
import { DriverProfileReviewCard } from "@/components/screensSections/DriverProfileSections/DriverProfileReviewCard";
import { DriverProfileVehicleCard } from "@/components/screensSections/DriverProfileSections/DriverProfileVehicleCard";
import { LanguagePicker } from "@/components/share/LanguagePicker";
import { ThemePicker } from "@/components/share/ThemePicker";
import { DriverProfileSkeleton } from "@/components/skeletons/DriverSkeletons";
import { AppHeader } from "@/components/ui/AppHeader";
import { Screen } from "@/components/ui/Screen";
import { DRIVER_ID } from "@/lib/driverSession";
import { useDriverQuery } from "@/lib/queries/driversQueries";

export default function DriverProfileScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const driverQuery = useDriverQuery(DRIVER_ID);
  const { data: driver, isLoading } = driverQuery;
  const [themePicker, setThemePicker] = useState(false);
  const [languagePicker, setLanguagePicker] = useState(false);

  if (isLoading || !driver) {
    return (
      <Screen contentClassName="pb-8" header={<AppHeader title={t("driver.profile")} showBack={false} />}>
        <DriverProfileSkeleton />
      </Screen>
    );
  }

  return (
    <Screen
      contentClassName="pb-8"
      header={<AppHeader title={t("driver.profile")} showBack={false} />}
      refreshing={driverQuery.isRefetching}
      onRefresh={() => driverQuery.refetch()}
    >
      <View className="px-4">
        <DriverProfileHeaderCard driver={driver} />
        <DriverProfileGeneralCard
          onThemePress={() => setThemePicker(true)}
          onLanguagePress={() => setLanguagePicker(true)}
        />
        <DriverProfileDetailsCard driver={driver} />
        <DriverProfileVehicleCard driver={driver} />
        <DriverProfileDocumentsCard driver={driver} />
        <DriverProfileReviewCard driver={driver} onPress={() => router.push("/driver/reviews")} />
        <DriverProfileHelpSection />
        <DriverProfileFooter />
      </View>

      <ThemePicker visible={themePicker} onClose={() => setThemePicker(false)} />
      <LanguagePicker visible={languagePicker} onClose={() => setLanguagePicker(false)} />
    </Screen>
  );
}
