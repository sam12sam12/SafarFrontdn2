import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Icon } from "@/components/ui/Icon";
import { colors } from "@/utils/theme";

/** Compact branded panel that keeps the sign-in screen tied to the corridor
 * the user was browsing: brand, a drawn Kandahar–Kabul route, and a secure
 * sign-in badge. Drawn from the palette rather than stock art so it stays
 * crisp at every screen size. */
export function SignInHero() {
  const { t } = useTranslation();

  return (
    <View className="mt-5 rounded-2xl overflow-hidden" style={{ height: 164 }}>
      <LinearGradient
        colors={["#1D4ED8", "#16388A", "#0B1B3B"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
      />
      <View className="absolute -top-16 -right-12 w-44 h-44 rounded-full border border-card/15" />
      <View className="absolute -top-8 -right-4 w-28 h-28 rounded-full border border-card/10" />
      <View className="absolute -bottom-20 -left-16 w-48 h-48 rounded-full border border-card/10" />

      <View className="flex-1 p-4 justify-between">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-2">
            <Image
              source={require("@/assets/images/icon.png")}
              style={{ width: 32, height: 32, borderRadius: 8 }}
              contentFit="cover"
            />
            <Text className="text-base-lg font-bold text-onPrimary">Express Highway</Text>
          </View>

          <View className="flex-row items-center gap-1 rounded-full bg-card/15 border border-card/25 px-2.5 py-1">
            <Icon name="lock" size={10} color={colors.onPrimary} />
            <Text className="text-2xs font-bold uppercase tracking-[0.8px] text-onPrimary">
              {t("auth.secureBadge")}
            </Text>
          </View>
        </View>

        <View>
          <View className="flex-row items-center">
            <View className="w-2 h-2 rounded-full bg-card" />
            <View className="flex-1 h-px bg-card/40 mx-1.5" />
            <View className="w-8 h-8 rounded-full bg-card items-center justify-center">
              <Icon name="directions-car" size={16} color={colors.primary} />
            </View>
            <View className="flex-1 h-px bg-card/40 mx-1.5" />
            <View className="w-2 h-2 rounded-full bg-card" />
          </View>
          <View className="flex-row items-center justify-between mt-2">
            <Text className="text-2xs font-bold uppercase tracking-[1px] text-onPrimary/80">
              {t("common.kandahar")}
            </Text>
            <Text className="text-2xs font-semibold text-onPrimary/60">
              {t("onboarding.journey")}
            </Text>
            <Text className="text-2xs font-bold uppercase tracking-[1px] text-onPrimary/80">
              {t("common.kabul")}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}
