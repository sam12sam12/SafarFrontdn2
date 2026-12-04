import { Text, View } from "react-native";

import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Section } from "@/components/ui/Section";
import { showToast } from "@/components/ui/Toast";
import type { useOwnerStatsOverview } from "@/hooks/useOwnerStatsOverview";
import { colors } from "@/utils/theme";

export function OwnerStatsTopDrivers({
  overview,
}: {
  overview: ReturnType<typeof useOwnerStatsOverview>;
}) {
  const { t, stats, drivers, monthName } = overview;

  return (
    <Section
      title={t("owner.topDrivers")}
      action={t("owner.allDrivers")}
      onAction={() => showToast("info", t("owner.driversTitle"), monthName)}
    >
      <Card>
        {(stats?.topDrivers ?? []).map((item, index) => {
          const driver = drivers?.find((entry) => entry.id === item.driverId);
          return (
            <View key={item.driverId} className="flex-row items-center gap-2.5 py-2">
              <Text className="w-4 text-sm font-semibold text-muted">{index + 1}</Text>
              <View className="w-9 h-9 rounded-full bg-primarySoft items-center justify-center">
                <Text className="text-sm font-bold text-avatarInk">{driver?.initials ?? "—"}</Text>
              </View>
              <View className="flex-1">
                <Text className="text-base-lg font-semibold text-text" numberOfLines={1}>
                  {driver?.name ?? t("seats.driver")}
                </Text>
                <View className="flex-row items-center gap-1">
                  <Icon name="star" size={10} color={colors.warning} />
                  <Text className="text-2xs text-secText">
                    {driver?.rating.toFixed(1) ?? "—"} · {driver?.plate ?? "—"}
                  </Text>
                </View>
              </View>
              <Text className="text-sm font-semibold text-secText">
                {item.value} {t("owner.tripsSuffix")}
              </Text>
            </View>
          );
        })}
      </Card>
    </Section>
  );
}
