import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Icon } from "@/components/ui/Icon";
import { colors } from "@/utils/theme";

/** Logo, eyebrow and the two-line headline on the first-launch screen. */
export function SplashHero() {
  const { t } = useTranslation();

  return (
    <View className="pt-10 items-center">
      <View className="w-20 h-20 rounded-3xl bg-primary items-center justify-center shadow-lg shadow-primary/30">
        <Icon name="route" size={40} color={colors.onPrimary} />
      </View>

      <View className="flex-row items-center gap-2 mt-6">
        <View className="w-1.5 h-1.5 rounded-full bg-primary" />
        <Text className="text-2xs font-bold tracking-[1.4px] uppercase text-secText">
          {t("onboarding.eyebrow")}
        </Text>
      </View>

      <Text className="text-3xl font-bold text-text text-center leading-9 mt-2">
        {t("onboarding.title1")}
        {"\n"}
        <Text className="text-primary">{t("onboarding.title2")}</Text> {t("onboarding.title3")}
      </Text>

      <Text className="text-base-lg text-secText text-center leading-6 mt-3 px-4">
        {t("onboarding.intro")}
      </Text>
    </View>
  );
}
