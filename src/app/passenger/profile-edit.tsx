import { RefreshControl } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useCSSVariable } from "uniwind";

import { EditProfileCard } from "@/components/screensSections/PassengerProfileEditSections/EditProfileCard";
import { ProfileSkeleton } from "@/components/skeletons/PassengerSkeletons";
import { AppButton } from "@/components/ui/AppButton";
import { AppHeader } from "@/components/ui/AppHeader";
import { Screen } from "@/components/ui/Screen";
import { useEditPassengerProfile } from "@/hooks/useEditPassengerProfile";

export default function EditProfileScreen() {
  const screen = useEditPassengerProfile();
  const { t, isLoading, profileQuery } = screen;

  const [primary, card] = useCSSVariable(["--color-primary", "--color-card"]) as string[];

  return (
    <Screen scroll={false} contentClassName="pb-8">
      <AppHeader title={t("editProfile.title")} />

      {isLoading ? (
        <ProfileSkeleton />
      ) : (
        <KeyboardAwareScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          bottomOffset={24}
          contentContainerClassName="px-4 pb-8"
          refreshControl={
            <RefreshControl
              refreshing={profileQuery.isRefetching}
              onRefresh={() => {
                profileQuery.refetch();
              }}
              tintColor={primary}
              colors={[primary]}
              progressBackgroundColor={card}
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
    </Screen>
  );
}
