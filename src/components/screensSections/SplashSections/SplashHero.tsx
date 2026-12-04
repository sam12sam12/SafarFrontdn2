import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { useCSSVariable } from "uniwind";

import { Icon } from "@/components/ui/Icon";
import { colors } from "@/utils/theme";

const FACTS: { value: string; labelKey: string }[] = [
  // The corridor runs two scheduled departures a day (06:30 and 13:00); the
  // card must not promise a frequency the timetable does not have.
  { value: "2", labelKey: "onboarding.frequency" },
  { value: "6h 45m", labelKey: "onboarding.journey" },
  { value: "2", labelKey: "onboarding.bags" },
];

/** Brand row and the studio car card. The card is where a first-time visitor
 * understands the product in one glance: which corridor, how often, how long,
 * and what is included — before any sign-in is mentioned. */
export function SplashHero() {
  const { t } = useTranslation();
  const [washFrom, washTo] = useCSSVariable(["--color-washFrom", "--color-washTo"]) as string[];

  return (
    <View>
      <View className="flex-row items-center justify-between pt-3">
        <View className="flex-row items-center gap-2.5">
          <View className="w-10 h-10 rounded-2xl bg-primarySolid items-center justify-center shadow-button shadow-buttonShadow">
            <Icon name="route" size={21} color={colors.onPrimary} />
          </View>
          <View>
            <Text className="text-lg font-bold text-text leading-5">Express Highway</Text>
            <Text className="text-2xs font-bold uppercase tracking-[1.1px] text-secText mt-1">
              {t("onboarding.title3")}
            </Text>
          </View>
        </View>

        <View className="flex-row items-center gap-1.5 rounded-full bg-card border border-border px-2.5 py-1.5">
          <Icon name="verified" size={12} color={colors.success} />
          <Text className="text-2xs font-bold uppercase tracking-[0.7px] text-text">
            {t("common.directExpress")}
          </Text>
        </View>
      </View>

      <View className="mt-5 rounded-2xl bg-card border border-border overflow-hidden shadow-card shadow-shadowColor">
        <View style={{ height: 214 }}>
          <LinearGradient
            colors={[washFrom, washTo]}
            start={{ x: 0.1, y: 0 }}
            end={{ x: 0.9, y: 1 }}
            style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
          />
          <View className="absolute -top-16 -right-14 w-48 h-48 rounded-full border border-primaryBorder/70" />
          <View className="absolute -top-9 -right-7 w-32 h-32 rounded-full border border-primaryBorder/50" />

          <Image
            source={require("@/assets/images/car-hero.jpg")}
            style={{ position: "absolute", left: -8, right: -8, bottom: 4, height: 172 }}
            contentFit="contain"
            priority="high"
          />

          <View className="absolute top-3 left-3 right-3 flex-row items-center justify-between">
            <View className="flex-row items-center gap-1.5 rounded-full bg-text/90 px-3 py-1.5">
              <Text className="text-2xs font-bold uppercase tracking-[0.8px] text-onPrimary">
                {t("common.kandahar")}
              </Text>
              <Icon name="swap-horiz" size={12} color={colors.primaryLight} />
              <Text className="text-2xs font-bold uppercase tracking-[0.8px] text-onPrimary">
                {t("common.kabul")}
              </Text>
            </View>
            <View className="flex-row items-center gap-1.5 rounded-full bg-card/95 border border-border px-2.5 py-1.5">
              <Icon name="ac-unit" size={11} color={colors.primary} />
              <Text className="text-2xs font-bold text-text">{t("common.ac")}</Text>
            </View>
          </View>
        </View>

        <View className="flex-row border-t border-secBorder bg-card">
          {FACTS.map((fact, index) => (
            <View
              key={fact.labelKey}
              className={
                index === 0
                  ? "flex-1 py-3 pl-4"
                  : "flex-1 py-3 items-center border-l border-secBorder"
              }
            >
              <Text className="text-lg font-bold text-text leading-5">{fact.value}</Text>
              <Text className="text-2xs font-semibold text-secText mt-1" numberOfLines={1}>
                {t(fact.labelKey)}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}
