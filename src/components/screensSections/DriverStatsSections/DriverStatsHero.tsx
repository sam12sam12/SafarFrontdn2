import { LinearGradient } from "expo-linear-gradient";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import type { DriverStats } from "@/lib/api/types";
import { formatNumber } from "@/lib/format";

export function DriverStatsHero({ stats, period }: { stats: DriverStats; period: string }) {
  const { t } = useTranslation();

  return (
    <LinearGradient
      colors={["#2563EB", "#1D4ED8", "#1E40AF"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ borderRadius: 18, padding: 15, marginTop: 12 }}
    >
      <View className="flex-row items-center justify-between">
        <Text className="text-2xs font-bold uppercase tracking-[0.9px] text-white/70">{period}</Text>
        <View className="rounded-full border border-white/30 bg-white/10 px-2 py-1">
          <Text className="text-2xs font-bold text-white/80">{t("driver.activePeriod")}</Text>
        </View>
      </View>

      <View className="flex-row items-baseline gap-1.5 mt-2">
        <Text className="text-4xl font-bold text-white">{formatNumber(stats.earned)}</Text>
        <Text className="text-base-lg font-bold text-white/85">AFN</Text>
      </View>
      <Text className="text-xs text-white/75 mt-1">
        {t("driver.fromGross", { amount: formatNumber(stats.gross) })}
      </Text>

      <View className="flex-row gap-2 mt-4">
        <View className="flex-1 rounded-md bg-white/10 border border-white/15 px-2.5 py-2">
          <Text className="text-2xs text-white/60">{t("driver.hero.collected")}</Text>
          <Text className="text-xl font-bold text-white mt-1">
            {formatNumber(stats.collected)} <Text className="text-xs font-semibold">AFN</Text>
          </Text>
        </View>
        <View className="flex-1 rounded-md bg-white/10 border border-white/15 px-2.5 py-2">
          <Text className="text-2xs text-white/60">{t("driver.hero.balance")}</Text>
          <Text className="text-xl font-bold text-white mt-1">
            {formatNumber(stats.balance)} <Text className="text-xs font-semibold">AFN</Text>
          </Text>
        </View>
      </View>

      <View className="flex-row items-center justify-between mt-2.5">
        <Text className="text-2xs text-white/60">
          {t("driver.nextPayout", { date: stats.nextPayoutDate })}
        </Text>
        <Text className="text-2xs text-white/60">{t("driver.hero.nextPayoutNote")}</Text>
      </View>
    </LinearGradient>
  );
}
