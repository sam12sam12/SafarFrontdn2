import { LinearGradient } from "expo-linear-gradient";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { useCSSVariable } from "uniwind";

import { Icon } from "@/components/ui/Icon";
import { colors } from "@/utils/theme";

export function ConfirmedBackdrop() {
  return (
    <LinearGradient
      colors={["#E8F1FF", "#F5F8FD"]}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={{ position: "absolute", left: 0, right: 0, top: 0, height: 430 }}
    />
  );
}

export function ConfirmedHero({ fromCity, toCity }: { fromCity: string; toCity: string }) {
  const { t } = useTranslation();
  const [primaryLight, primary, primaryDark] = useCSSVariable([
    "--color-primaryLight",
    "--color-primary",
    "--color-primaryDark",
  ]) as string[];

  return (
    <View className="items-center">
      <View className="w-[104px] h-[104px] rounded-full bg-primarySoft items-center justify-center">
        <LinearGradient
          colors={[primaryLight, primary, primaryDark]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ width: 82, height: 82, borderRadius: 41 }}
        >
          <View className="flex-1 items-center justify-center">
            <Icon name="check" size={42} color={colors.onPrimary} />
          </View>
        </LinearGradient>
      </View>

      <View className="flex-row items-center gap-1.5 rounded-full bg-card border border-primaryBorder px-3 py-1.5 mt-4 shadow-sm shadow-shadowColor">
        <Icon name="verified" size={13} color={colors.primary} />
        <Text className="text-2xs font-bold uppercase tracking-[1px] text-primary">
          {t("confirmed.badge")}
        </Text>
      </View>

      <Text className="text-3xl font-bold text-text text-center mt-3">{t("confirmed.title")}</Text>
      <Text className="text-base text-secText text-center mt-2 leading-5 max-w-[300px]">
        {t("confirmed.subtitle", { from: fromCity, to: toCity })}
      </Text>
    </View>
  );
}
