import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Icon, type IconName } from "@/components/ui/Icon";
import { colors } from "@/utils/theme";

const BENEFITS: { icon: IconName; key: string }[] = [
  { icon: "event-available", key: "auth.benefitSeats" },
  { icon: "near-me", key: "auth.benefitTrack" },
  { icon: "support-agent", key: "auth.benefitSupport" },
];

/** What the account actually unlocks. Three concrete permissions, not a
 * feature dump — the reason to sign in right now. */
export function SignInBenefits() {
  const { t } = useTranslation();

  return (
    <View className="mt-5 rounded-xl bg-card border border-border overflow-hidden">
      {BENEFITS.map((benefit, index) => (
        <View
          key={benefit.key}
          className={
            index === 0
              ? "flex-row items-center gap-3 px-3.5 py-3"
              : "flex-row items-center gap-3 px-3.5 py-3 border-t border-secBorder"
          }
        >
          <View className="w-8 h-8 rounded-lg bg-primarySoft items-center justify-center">
            <Icon name={benefit.icon} size={16} color={colors.primary} />
          </View>
          <Text className="flex-1 text-base-lg font-semibold text-text">
            {t(benefit.key)}
          </Text>
          <Icon name="check" size={15} color={colors.success} />
        </View>
      ))}
    </View>
  );
}
