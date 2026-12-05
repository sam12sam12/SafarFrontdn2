import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import { EditProfileCard } from "@/components/screensSections/PassengerProfileEditSections/EditProfileCard";
import { ProfileSkeleton } from "@/components/skeletons/PassengerSkeletons";
import { AppButton } from "@/components/ui/AppButton";
import { AppHeader } from "@/components/ui/AppHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import ThemedRefreshControl from "@/components/ui/ThemedRefreshControl";
import { Screen } from "@/components/ui/Screen";
import { useEditPassengerProfile } from "@/hooks/useEditPassengerProfile";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";

export default function EditProfileScreen() {
  const screen = useEditPassengerProfile();
  const { t, isLoading, profile, profileQuery } = screen;
  const guard = useUnsavedChangesGuard(screen.hasChanges);

  return (
    <Screen scroll={false} contentClassName="pb-8">
      <AppHeader title={t("editProfile.title")} onBack={guard.guardBack} />

      {isLoading || !profile ? (
        profileQuery.isError ? (
          <EmptyState
            icon="cloud-off"
            title={t("common.loadFailedTitle")}
            description={t("common.loadFailedBody")}
            actionLabel={t("common.retry")}
            onAction={() => profileQuery.refetch()}
            position="top"
          />
        ) : (
          <ProfileSkeleton />
        )
      ) : (
        <KeyboardAwareScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          bottomOffset={24}
          contentContainerClassName="px-4 pb-8"
          refreshControl={
            <ThemedRefreshControl
              refreshing={profileQuery.isRefetching}
              onRefresh={() => {
                profileQuery.refetch();
              }}
            />
          }
        >
          <EditProfileCard screen={screen} />

          <AppButton
            className="mt-4"
            label={t("editProfile.save")}
            icon="check"
            loading={screen.isPending || screen.isSubmitting}
            onPress={screen.submit}
          />
        </KeyboardAwareScrollView>
      )}
      {guard.DiscardGuardModal}
    </Screen>
  );
}
