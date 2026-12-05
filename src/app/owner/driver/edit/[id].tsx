import { View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import { EditDriverDetailsCard } from "@/components/screensSections/OwnerDriverEditSections/EditDriverDetailsCard";
import {
  EditDriverAvailabilityCard,
  EditDriverStationCard,
} from "@/components/screensSections/OwnerDriverEditSections/EditDriverVehicleCards";
import { OwnerDriverProfileSkeleton } from "@/components/skeletons/OwnerSkeletons";
import { AppButton } from "@/components/ui/AppButton";
import { AppHeader } from "@/components/ui/AppHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen } from "@/components/ui/Screen";
import { useEditDriver } from "@/hooks/useEditDriver";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";

export default function OwnerEditDriverScreen() {
  const screen = useEditDriver();
  const { t, router, driver, driverQuery, isLoading } = screen;
  const guard = useUnsavedChangesGuard(screen.hasChanges);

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
          icon={driverQuery.isError ? "cloud-off" : "person-off"}
          title={driverQuery.isError ? t("common.loadFailedTitle") : t("owner.driverNotFound")}
          description={
            driverQuery.isError ? t("common.loadFailedBody") : t("owner.driverNotFoundBody")
          }
          actionLabel={driverQuery.isError ? t("common.retry") : t("owner.driversTitle")}
          onAction={() =>
            driverQuery.isError ? driverQuery.refetch() : router.replace("/owner/drivers")
          }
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
            onPress={guard.guardBack}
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
      <AppHeader
        title={t("owner.editDriverTitle")}
        subtitle={driver.name}
        onBack={guard.guardBack}
      />

      <KeyboardAwareScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        bottomOffset={24}
        contentContainerClassName="px-4 pb-8 gap-3"
      >
        <EditDriverDetailsCard screen={screen} />
        <EditDriverStationCard screen={screen} />
        <EditDriverAvailabilityCard screen={screen} />
      </KeyboardAwareScrollView>
      {guard.DiscardGuardModal}
    </Screen>
  );
}
