import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { SplashFeatureList } from "@/components/screensSections/SplashSections/SplashFeatureList";
import { SplashHero } from "@/components/screensSections/SplashSections/SplashHero";
import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import { Screen } from "@/components/ui/Screen";
import { useAuth } from "@/hooks/useAuth";
import { useSessionStore } from "@/Stores/useSessionStore";
import { colors } from "@/utils/theme";

/** First launch. There is no phone-number form: browsing is public, so the
 * default action lands on the passenger home and trips, and the only sign-in
 * is Google (the same gate bazar56 uses). */
export default function SplashScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const setRole = useSessionStore((state) => state.setRole);
  const { signIn, isSigningIn } = useAuth();

  const browse = () => {
    setRole("passenger");
    router.replace("/passenger");
  };

  const handleGoogle = async () => {
    if (await signIn()) browse();
  };

  return (
    <Screen contentClassName="px-4 pb-8">
      <LinearGradient
        colors={["#E7F1FF", "#F4F9FF", "#F5F8FD"]}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        style={{ position: "absolute", left: 0, right: 0, top: -100, height: 560 }}
      />

      <SplashHero />
      <SplashFeatureList />

      <View className="mt-8 gap-3">
        <Ripple
          onPress={browse}
          accessibilityLabel={t("auth.browseAsGuest")}
          className="flex-row items-center justify-center gap-2 h-12 rounded-base bg-primary"
        >
          <Text className="text-base-lg font-bold text-onPrimary">{t("auth.browseTrips")}</Text>
          <Icon name="arrow-forward" size={18} color={colors.onPrimary} />
        </Ripple>

        <Ripple
          onPress={handleGoogle}
          disabled={isSigningIn}
          accessibilityLabel={t("auth.continueWithGoogle")}
          accessibilityState={{ disabled: isSigningIn }}
          className="flex-row items-center justify-center gap-3 h-12 rounded-base bg-card border border-border shadow-sm shadow-shadowColor"
        >
          <Image
            source={require("@/assets/images/google.png")}
            style={{ width: 20, height: 20 }}
            contentFit="contain"
          />
          <Text className="text-base-lg font-bold text-text">
            {isSigningIn ? t("auth.signingIn") : t("auth.continueWithGoogle")}
          </Text>
        </Ripple>
      </View>

      <View className="flex-row items-center justify-between mt-8 px-4">
        {(["checkpoints", "bagsFree", "helpline"] as const).map((key, index) => (
          <View key={key} className="flex-row items-center gap-4">
            {index > 0 ? <View className="w-1 h-1 rounded-full bg-border" /> : null}
            <View className="items-center gap-1">
              <Icon
                name={key === "checkpoints" ? "wifi-tethering" : key === "bagsFree" ? "luggage" : "support-agent"}
                size={17}
                color="#94A3B8"
              />
              <Text className="text-xs font-semibold text-secText text-center">
                {t(`onboarding.${key}`)}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </Screen>
  );
}
