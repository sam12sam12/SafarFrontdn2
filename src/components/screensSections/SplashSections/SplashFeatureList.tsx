import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Icon, type IconName } from "@/components/ui/Icon";
import { colors } from "@/utils/theme";

const FEATURES: { icon: IconName; titleKey: string; bodyKey: string }[] = [
  { icon: "schedule", titleKey: "onboarding.dailyTrips", bodyKey: "onboarding.dailyTripsSub" },
  { icon: "ac-unit", titleKey: "onboarding.ac", bodyKey: "onboarding.acSub" },
  { icon: "shield", titleKey: "onboarding.safeDoor", bodyKey: "onboarding.safeDoorSub" },
];

/** The three service guarantees on the first-launch screen. */
export function SplashFeatureList() {
  const { t } = useTranslation();

  return (
    <View className="gap-2.5 mt-8">
      {FEATURES.map((feature) => (
        <View
          key={feature.titleKey}
          className="rounded-full bg-card border border-border flex-row items-center gap-3 py-2.5 pl-2.5 pr-3"
        >
          <View className="w-10 h-10 rounded-full bg-primarySoft items-center justify-center">
            <Icon name={feature.icon} size={19} color={colors.primary} />
          </View>
          <View className="flex-1">
            <Text className="text-base-lg font-bold text-text">{t(feature.titleKey)}</Text>
            <Text className="text-sm text-secText mt-0.5" numberOfLines={1}>
              {t(feature.bodyKey)}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}
