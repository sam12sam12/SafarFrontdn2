import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { colors } from "@/utils/theme";

/** My Trips for a visitor with no session: an empty board that says why, with
 * the one action that fills it. Nothing from the demo account is shown. */
export function BookingsGuestCard({ onSignIn }: { onSignIn: () => void }) {
  const { t } = useTranslation();

  return (
    <View className="flex-1 px-4">
      <EmptyState
        icon="confirmation-number"
        title={t("bookings.guestTitle")}
        description={t("bookings.guestBody")}
      />

      <AppButton
        label={t("auth.continueWithGoogle")}
        icon="login"
        iconPosition="left"
        onPress={onSignIn}
      />

      <View className="flex-row items-center justify-center gap-1.5 mt-4 px-2">
        <Icon name="lock" size={13} color={colors.muted} />
        <Text className="text-xs text-muted flex-1">{t("bookings.guestHint")}</Text>
      </View>
    </View>
  );
}
