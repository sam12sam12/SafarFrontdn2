import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { Icon } from "@/components/ui/Icon";
import { colors } from "@/utils/theme";

type Props = {
  onContinue: () => void;
  loading?: boolean;
};

/** The intro's only action. Browsing is public, so this is a plain Continue —
 * Google sign-in is deliberately deferred to the moment it is actually
 * needed (a booking), which keeps the first screen focused on the service. */
export function SplashFooter({ onContinue, loading }: Props) {
  const { t } = useTranslation();

  return (
    <View className="mt-7">
      <AppButton
        label={t("onboarding.continue")}
        icon="arrow-forward"
        onPress={onContinue}
        loading={loading}
        pill
        className="h-14 justify-center"
      />

      <View className="flex-row items-center justify-center gap-1.5 mt-3">
        <Icon name="lock-outline" size={11} color={colors.muted} />
        <Text className="text-2xs text-secText text-center">{t("onboarding.continueHint")}</Text>
      </View>

      <View className="flex-row items-center justify-center gap-4 mt-5">
        {(
          [
            ["wifi-tethering", "onboarding.checkpoints"],
            ["luggage", "onboarding.bagsFree"],
            ["support-agent", "onboarding.helpline"],
          ] as const
        ).map(([icon, key]) => (
          <View key={key} className="items-center gap-1">
            <Icon name={icon} size={15} color={colors.muted} />
            <Text className="text-2xs font-semibold text-secText text-center leading-3">
              {t(key)}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
