import { Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { GoogleSignInButton } from "@/components/ui/GoogleSignInButton";
import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import type { PassengerProfileScreen } from "@/hooks/usePassengerProfile";
import { colors } from "@/utils/theme";

export function ProfileFooter({ screen }: { screen: PassengerProfileScreen }) {
  const { t, logout, isSignedIn } = screen;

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
        <GoogleSignInButton className="mt-5" />
      )}

      <View className="items-center mt-4 gap-1">
        {isSignedIn ? (
          <Ripple
            onPress={() => screen.setDeleteOpen(true)}
            accessibilityLabel={t("profile.delete")}
            className="rounded-full px-3 py-1.5"
          >
            <Text className="text-sm font-semibold text-error">{t("profile.delete")}</Text>
          </Ripple>
        ) : null}
        <View className="flex-row items-center gap-1.5">
          <Icon name="route" size={11} color={colors.muted} />
          <Text className="text-2xs text-muted">{t("profile.version")}</Text>
        </View>
      </View>

      <ConfirmationModal
        visible={screen.deleteOpen}
        danger
        loading={screen.isDeleting}
        title={t("profile.deleteTitle")}
        description={t("profile.deleteBody")}
        confirmLabel={t("profile.deleteConfirm")}
        cancelLabel={t("profile.deleteCancel")}
        onConfirm={screen.deleteAccount}
        onCancel={() => screen.setDeleteOpen(false)}
      />
    </>
  );
}
