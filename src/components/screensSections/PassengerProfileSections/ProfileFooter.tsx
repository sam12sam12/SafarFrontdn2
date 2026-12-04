import { Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { Icon } from "@/components/ui/Icon";
import type { PassengerProfileScreen } from "@/hooks/usePassengerProfile";

export function ProfileFooter({ screen }: { screen: PassengerProfileScreen }) {
  const { t, logout, signIn, isSignedIn } = screen;

  return (
    <>
      {isSignedIn ? (
        <AppButton
          label={t("profile.logout")}
          variant="danger"
          icon="logout"
          iconPosition="left"
          className="mt-5"
          onPress={logout}
        />
      ) : (
        <AppButton
          label={t("auth.continueWithGoogle")}
          icon="login"
          iconPosition="left"
          className="mt-5"
          onPress={signIn}
        />
      )}

      <View className="items-center mt-4 gap-1">
        <Text className="text-sm text-muted">{t("profile.delete")}</Text>
        <View className="flex-row items-center gap-1.5">
          <Icon name="route" size={11} color="#94A3B8" />
          <Text className="text-2xs text-muted">{t("profile.version")}</Text>
        </View>
      </View>
    </>
  );
}
