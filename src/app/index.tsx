import { LinearGradient } from "expo-linear-gradient";
import { Redirect, useRouter } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useCSSVariable } from "uniwind";

import { SplashFeatureList } from "@/components/screensSections/SplashSections/SplashFeatureList";
import { SplashFooter } from "@/components/screensSections/SplashSections/SplashFooter";
import { SplashHero } from "@/components/screensSections/SplashSections/SplashHero";
import { Screen } from "@/components/ui/Screen";
import { useWelcomeGate } from "@/hooks/useWelcomeGate";
import { useSessionStore } from "@/Stores/useSessionStore";

/** First launch only. Shows what the service is (corridor, cadence, comfort)
 * and then gets out of the way with a single Continue. Returning visitors are
 * redirected straight to the passenger home; sign-in is never part of this
 * screen and is only pushed by a gated action. */
export default function WelcomeScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { state, complete } = useWelcomeGate();
  const setRole = useSessionStore((store) => store.setRole);
  const [isStarting, setIsStarting] = useState(false);
  const [washFrom, washTo] = useCSSVariable(["--color-washFrom", "--color-washTo"]) as string[];

  if (state === "checking") return <View className="flex-1 bg-mainBack" />;
  if (state === "returning") return <Redirect href="/passenger" />;

  const handleContinue = async () => {
    setIsStarting(true);
    await complete();
    setRole("passenger");
    router.replace("/passenger");
  };

  return (
    <Screen contentClassName="px-5 pb-8">
      <LinearGradient
        colors={[washFrom, washTo]}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        style={{ position: "absolute", left: 0, right: 0, top: -100, height: 620 }}
      />

      <Animated.View entering={FadeInDown.duration(460)}>
        <SplashHero />
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(460).delay(90)}>
        <Text className="text-3xl font-bold text-text leading-8 mt-6">
          {t("onboarding.title1")}{" "}
          <Text className="text-primary">{t("onboarding.title2")}</Text>
          {"\n"}
          {t("onboarding.title3")}
        </Text>
        <Text className="text-base-lg text-secText leading-5 mt-2">{t("onboarding.intro")}</Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(460).delay(160)}>
        <SplashFeatureList />
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(460).delay(230)}>
        <SplashFooter onContinue={handleContinue} loading={isStarting} />
      </Animated.View>
    </Screen>
  );
}
