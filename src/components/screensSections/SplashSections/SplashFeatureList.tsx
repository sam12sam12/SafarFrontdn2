import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Icon, type IconName } from "@/components/ui/Icon";
import { colors } from "@/utils/theme";

const FEATURES: { icon: IconName; titleKey: string; bodyKey: string }[] = [
  { icon: "schedule", titleKey: "onboarding.dailyTrips", bodyKey: "onboarding.dailyTripsSub" },
  { icon: "shield", titleKey: "onboarding.safeDoor", bodyKey: "onboarding.safeDoorSub" },
  { icon: "ac-unit", titleKey: "onboarding.ac", bodyKey: "onboarding.acSub" },
];

/** Three compact service cards — the guarantees a passenger weighs before
 * choosing a carrier, sized to scan in one row on a phone. */
export function SplashFeatureList() {
  const { t } = useTranslation();

  return (
    <View className="mt-7">
      <Text className="text-xs font-bold uppercase tracking-[1.2px] text-muted">
        {t("onboarding.serviceTitle")}
      </Text>

      <View className="flex-row gap-2.5 mt-3">
        {FEATURES.map((feature) => (
          <View
            key={feature.titleKey}
            className="flex-1 rounded-xl bg-card border border-border p-3"
          >
            <View className="w-8 h-8 rounded-lg bg-primarySoft items-center justify-center">
              <Icon name={feature.icon} size={17} color={colors.primary} />
            </View>
            <Text className="text-base-lg font-bold text-text leading-4 mt-2.5" numberOfLines={3}>
              {t(feature.titleKey)}
            </Text>
            <Text className="text-2xs text-secText leading-3.5 mt-1.5" numberOfLines={4}>
              {t(feature.bodyKey)}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
