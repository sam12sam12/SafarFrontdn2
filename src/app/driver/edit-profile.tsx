import { View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import {
  DriverEditDetailsCard,
  DriverEditSignInCard,
} from "@/components/screensSections/DriverEditProfileSections/DriverEditProfileCards";
import { DriverProfileSkeleton } from "@/components/skeletons/DriverSkeletons";
import { AppButton } from "@/components/ui/AppButton";
import { AppHeader } from "@/components/ui/AppHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen } from "@/components/ui/Screen";
import { useDriverEditProfile } from "@/hooks/useDriverEditProfile";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";

export default function DriverEditProfileScreen() {
  const screen = useDriverEditProfile();
  const { t, driver, driverQuery, isLoading } = screen;
  const guard = useUnsavedChangesGuard(screen.hasChanges);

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
        title={t("driver.editProfile")}
        subtitle={t("driver.editProfileSub")}
        onBack={guard.guardBack}
      />

      {isLoading || !driver ? (
        driverQuery.isError ? (
          <EmptyState
            icon="cloud-off"
            title={t("common.loadFailedTitle")}
            description={t("common.loadFailedBody")}
            actionLabel={t("common.retry")}
            onAction={() => driverQuery.refetch()}
            position="top"
          />
        ) : (
          <DriverProfileSkeleton />
        )
      ) : (
        <KeyboardAwareScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          bottomOffset={24}
          contentContainerClassName="px-4 pb-8 gap-3"
        >
          <DriverEditDetailsCard screen={screen} driver={driver} />
          <DriverEditSignInCard screen={screen} />
        </KeyboardAwareScrollView>
      )}
      {guard.DiscardGuardModal}
    </Screen>
  );
}
