import { Text, View } from "react-native";

import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Section } from "@/components/ui/Section";
import type { useOwnerStatsOverview } from "@/hooks/useOwnerStatsOverview";
import { formatNumber } from "@/lib/format";
import { cn } from "@/utils/cn";
import { colors } from "@/utils/theme";

/** Trips and collected revenue per captain — contribution, not just activity. */
export function OwnerStatsTopDrivers({
  overview,
}: {
  overview: ReturnType<typeof useOwnerStatsOverview>;
}) {
  const { t, stats, drivers } = overview;
  const topDrivers = stats?.topDrivers ?? [];

  return (
    <Section title={t("owner.topDrivers")}>
      <Card className="p-0 overflow-hidden">
        {topDrivers.map((item, index) => {
          // The stats payload names each captain; the roster is only a fallback
          // for older responses while it loads.
          const driver = drivers?.find((entry) => entry.id === item.driverId);
          const name = item.name ?? driver?.name;
          const initials = item.initials ?? driver?.initials;
          const rating = item.rating ?? driver?.rating;
          return (
            <View
              key={item.driverId}
              className={cn(
                "flex-row items-center gap-3 px-4 py-3",
                index > 0 && "border-t border-border",
              )}
            >
              <Text className="w-4 text-sm font-bold text-muted">{index + 1}</Text>
              <Avatar initials={initials ?? "—"} size="sm" />
              <View className="flex-1">
                <Text className="text-base-lg font-semibold text-text" numberOfLines={1}>
                  {name ?? t("seats.driver")}
                </Text>
                <View className="flex-row items-center gap-1 mt-0.5">
                  <Icon name="star" size={11} color={colors.warning} />
                  <Text className="text-2xs text-secText">
                    {rating ? rating.toFixed(1) : "—"} · {item.value} {t("owner.tripsSuffix")}
                  </Text>
                </View>
              </View>
              <View className="items-end">
                <Text className="text-sm font-bold text-text">{formatNumber(item.revenue)}</Text>
                <Text className="text-2xs text-muted">{t("common.afn")}</Text>
              </View>
            </View>
          );
        })}
        {topDrivers.length === 0 ? (
          <Text className="text-sm text-muted px-4 py-5">{t("owner.noDriverData")}</Text>
        ) : null}
      </Card>
    </Section>
  );
}
