import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { DriverProfileDetailsCard } from "@/components/screensSections/DriverProfileSections/DriverProfileDetailsCard";
import { DriverProfileHeaderCard } from "@/components/screensSections/DriverProfileSections/DriverProfileHeaderCard";
import { DriverProfileReviewCard } from "@/components/screensSections/DriverProfileSections/DriverProfileReviewCard";
import { DriverProfileVehicleCard } from "@/components/screensSections/DriverProfileSections/DriverProfileVehicleCard";
import { DriverProfileSkeleton } from "@/components/skeletons/DriverSkeletons";
import { AppButton } from "@/components/ui/AppButton";
import { AppHeader } from "@/components/ui/AppHeader";
import { HeaderIcon } from "@/components/ui/HeaderIcon";
import { Screen } from "@/components/ui/Screen";
import { showToast } from "@/components/ui/Toast";
import { useAuth } from "@/hooks/useAuth";
import { DRIVER_ID } from "@/lib/driverSession";
import { useDriverQuery } from "@/lib/queries/driversQueries";

export default function DriverProfileScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const driverQuery = useDriverQuery(DRIVER_ID);
  const { data: driver, isLoading } = driverQuery;
  const { signOut } = useAuth();

  const header = (
    <AppHeader
      title={t("driver.profile")}
      subtitle={t("driver.portal")}
      showBack={false}
      right={
        <View className="flex-row gap-1">
          <HeaderIcon
            icon="qr-code-2"
            accessibilityLabel={t("driver.qr")}
            onPress={() => showToast("info", t("driver.qr"), t("driver.qrBody"))}
          />
          <HeaderIcon
            icon="edit"
            accessibilityLabel={t("driver.editProfile")}
            onPress={() => router.push("/driver/edit-profile")}
          />
        </View>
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
        <DriverProfileReviewCard driver={driver} />

        <AppButton
          label={t("driver.signOut")}
          variant="danger"
          icon="logout"
          iconPosition="left"
          className="mt-4"
          onPress={async () => {
            // Real sign-out: ends the session and clears the previous account's
            // cached data before the driver portal is left behind.
            await signOut();
            router.replace("/");
          }}
        />

        <Text className="text-xs text-muted text-center mt-3">
          {t("driver.version", { version: "2.4.0", build: 491 })}
        </Text>
      </View>
    </Screen>
  );
}
