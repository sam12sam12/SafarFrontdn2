import { LinearGradient } from "expo-linear-gradient";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Icon } from "@/components/ui/Icon";
import { colors } from "@/utils/theme";

/** The boarding-pass banner. No bundled stock photo: the artwork is drawn from
 * the brand palette, and any photo the app shows comes from uploaded storage. */
export function PassengerHomeBanner() {
  const { t } = useTranslation();

  return (
    <View className="mt-3 overflow-hidden bg-text" style={{ borderRadius: 18, height: 200 }}>
      <LinearGradient
        colors={["#1D4ED8", "#0F2A63"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
      />
      <LinearGradient
        colors={[colors.text, "transparent"]}
        start={{ x: 0.15, y: 1 }}
        end={{ x: 0.75, y: 0.2 }}
        className="flex-1 justify-end p-4"
      >
        <View className="flex-row items-center gap-1.5 self-start rounded-full bg-card/15 border border-card/25 px-2.5 py-1">
          <Icon name="directions-car" size={11} color={colors.onPrimary} />
          <Text className="text-2xs font-bold uppercase tracking-[0.9px] text-onPrimary">
            {t("common.directExpress")}
          </Text>
        </View>
        <Text className="text-2xl font-bold text-onPrimary leading-7 mt-2">
          {t("home.bannerTitle")}
        </Text>
        <Text className="text-sm text-onPrimary/80 mt-1" numberOfLines={1}>
          {t("home.fleetSubtitle")}
        </Text>
      </LinearGradient>
    </View>
  );
}
