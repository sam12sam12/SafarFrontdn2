import { View } from "react-native";

import { ProfileFooter } from "@/components/screensSections/PassengerProfileSections/ProfileFooter";
import { ProfileIdentityCard } from "@/components/screensSections/PassengerProfileSections/ProfileIdentityCard";
import {
  ProfileGeneralCard,
  ProfileInfoCard,
  ProfilePortalCard,
} from "@/components/screensSections/PassengerProfileSections/ProfileSettingsCards";
import { LanguagePicker } from "@/components/share/LanguagePicker";
import { ThemePicker } from "@/components/share/ThemePicker";
import { ProfileSkeleton } from "@/components/skeletons/PassengerSkeletons";
import { AppHeader } from "@/components/ui/AppHeader";
import { Screen } from "@/components/ui/Screen";
import { usePassengerProfile } from "@/hooks/usePassengerProfile";

export default function PassengerProfileScreen() {
  const screen = usePassengerProfile();

  return (
    <Screen
      contentClassName="pb-8"
      refreshing={screen.profileQuery.isRefetching}
      onRefresh={screen.profileQuery.refetch}
    >
      <AppHeader title={screen.t("profile.title")} showBack={false} />

      {screen.isLoading ? (
        <ProfileSkeleton />
      ) : (
        <View className="px-4">
          <ProfileIdentityCard screen={screen} />
          <ProfileGeneralCard screen={screen} />
          <ProfileInfoCard screen={screen} />
          <ProfilePortalCard screen={screen} />
          <ProfileFooter screen={screen} />
        </View>
      )}

      <ThemePicker visible={screen.themePicker} onClose={() => screen.setThemePicker(false)} />
      <LanguagePicker
        visible={screen.languagePicker}
        onClose={() => screen.setLanguagePicker(false)}
      />
    </Screen>
  );
}
