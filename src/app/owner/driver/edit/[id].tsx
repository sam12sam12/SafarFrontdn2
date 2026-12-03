import { View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import { EditDriverDetailsCard } from "@/components/screensSections/OwnerDriverEditSections/EditDriverDetailsCard";
import {
  EditDriverAvailabilityCard,
  EditDriverStationCard,
  EditDriverVehicleCard,
} from "@/components/screensSections/OwnerDriverEditSections/EditDriverVehicleCards";
import { OwnerDriverProfileSkeleton } from "@/components/skeletons/OwnerSkeletons";
import { AppButton } from "@/components/ui/AppButton";
import { AppHeader } from "@/components/ui/AppHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen } from "@/components/ui/Screen";
import { useEditDriver } from "@/hooks/useEditDriver";

export default function OwnerEditDriverScreen() {
  const screen = useEditDriver();
  const { t, router, driver, isLoading } = screen;

  if (isLoading) {
    return (
      <Screen contentClassName="pb-8">
        <AppHeader title={t("owner.editDriverTitle")} />
        <OwnerDriverProfileSkeleton />
      </Screen>
    );
  }

  if (!driver) {
    return (
      <Screen contentClassName="pb-8">
        <AppHeader title={t("owner.editDriverTitle")} />
        <EmptyState
          icon="person-off"
          title={t("owner.driverNotFound")}
          description={t("owner.driverNotFoundBody")}
          actionLabel={t("owner.driversTitle")}
          onAction={() => router.replace("/owner/drivers")}
        />
      </Screen>
    );
  }

  return (
    <Screen
      scroll={false}
      footer={
        <View className="flex-row gap-2.5 px-4 py-3 bg-mainBack border-t border-border">
          <AppButton
            label={t("owner.cancel")}
            variant="secondary"
            className="flex-1"
            onPress={() => router.back()}
          />
          <AppButton
            label={t("owner.saveChanges")}
            className="flex-[1.5]"
            loading={screen.isPending || screen.isSubmitting}
            onPress={screen.submit}
          />
        </View>
      }
    >
      <AppHeader title={t("owner.editDriverTitle")} subtitle={driver.name} />

      <KeyboardAwareScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        bottomOffset={24}
        contentContainerClassName="px-4 pb-8 gap-3"
      >
        <EditDriverDetailsCard screen={screen} />
        <EditDriverStationCard screen={screen} />
        <EditDriverVehicleCard screen={screen} />
        <EditDriverAvailabilityCard screen={screen} />
      </KeyboardAwareScrollView>
    </Screen>
  );
}
