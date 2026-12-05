import { Text, View } from "react-native";

import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Section } from "@/components/ui/Section";
import type { useOwnerStatsOverview } from "@/hooks/useOwnerStatsOverview";
import { formatDayMonth, formatTripDate } from "@/lib/dates";
import { formatNumber } from "@/lib/format";
import { cn } from "@/utils/cn";
import { colors } from "@/utils/theme";

const CHART_HEIGHT = 112;

/** Seven honest bars, one highlighted best day, and the period total. */
export function OwnerStatsTrend({ overview }: { overview: ReturnType<typeof useOwnerStatsOverview> }) {
  const { t, weekly, weeklyTotal, bestDay } = overview;
  const afn = t("common.afn");
  const max = Math.max(...weekly.map((point) => point.value), 1);
  const first = weekly[0]?.date;
  const last = weekly[weekly.length - 1]?.date;
  const rangeLabel = first && last ? `${formatDayMonth(first)} – ${formatDayMonth(last)}` : null;

  return (
    <Section title={t("owner.revenueTrend")}>
      <Card>
        <View className="flex-row items-start justify-between gap-3">
          <View className="flex-1 min-w-0">
            <Text className="text-2xs font-bold uppercase tracking-[1px] text-muted">
              {t("owner.last7Days")}
            </Text>
            <Text className="text-2xl font-bold text-text mt-1">
              {formatNumber(Math.round(weeklyTotal))}{" "}
              <Text className="text-sm font-semibold text-secText">{afn}</Text>
            </Text>
            {rangeLabel ? <Text className="text-xs text-muted mt-0.5">{rangeLabel}</Text> : null}
          </View>
          <View className="items-end">
            <Text className="text-2xs font-bold uppercase tracking-[1px] text-muted">
              {t("owner.bestDay")}
            </Text>
            <View className="flex-row items-center gap-1 mt-1.5">
              <Icon name="star" size={12} color={colors.warning} />
              <Text className="text-base-lg font-semibold text-text" numberOfLines={1}>
                {bestDay.date ? formatTripDate(bestDay.date) : bestDay.label || "—"}
              </Text>
            </View>
            <Text className="text-2xs text-secText">
              {formatNumber(Math.round(bestDay.value))} {afn}
            </Text>
          </View>
        </View>

        <View className="flex-row items-end gap-2 mt-5" style={{ height: CHART_HEIGHT }}>
          {weekly.map((point) => {
            const best = point.value === bestDay.value && point.value > 0;
            const height = Math.max(4, Math.round((point.value / max) * CHART_HEIGHT));
            return (
              <View
                key={point.date ?? point.label}
                className="flex-1 min-w-0 justify-end h-full"
              >
                <View
                  className={cn(
                    "w-full rounded-t-md",
                    point.value === 0 ? "bg-disable" : best ? "bg-primarySolid" : "bg-primarySoft",
                  )}
                  style={{ height }}
                />
              </View>
            );
          })}
        </View>

        <View className="flex-row gap-2 mt-2">
          {weekly.map((point) => (
            <Text
              key={point.date ?? point.label}
              className="flex-1 min-w-0 text-center text-2xs text-muted"
              numberOfLines={1}
            >
              {point.date ? formatDayMonth(point.date) : point.label}
            </Text>
          ))}
        </View>
      </Card>
    </Section>
  );
}
