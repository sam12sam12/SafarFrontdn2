import { Text, View } from "react-native";

import { Card } from "@/components/ui/Card";
import { BarChart, SplitBar } from "@/components/ui/Progress";
import { Section } from "@/components/ui/Section";
import type { useOwnerStatsOverview } from "@/hooks/useOwnerStatsOverview";
import { formatNumber } from "@/lib/format";

type Bar = { label: string; value: number; pct: number };

function BreakdownGroup({
  title,
  items,
  suffix,
  money = true,
  unit,
}: {
  title: string;
  items: Bar[];
  suffix?: string;
  money?: boolean;
  unit: string;
}) {
  return (
    <View className="gap-2.5">
      <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted">{title}</Text>
      {items.map((item) => (
        <View key={item.label} className="gap-1">
          <View className="flex-row items-center justify-between">
            <Text className="text-base-lg font-semibold text-text">{item.label}</Text>
            <Text className="text-sm text-secText">
              {money ? `${formatNumber(item.value)} ${unit}` : item.value}
              {suffix ? ` ${suffix}` : ""} · {item.pct}%
            </Text>
          </View>
          <SplitBar pct={item.pct} tone="blue" />
        </View>
      ))}
    </View>
  );
}

export function OwnerStatsBreakdown({
  overview,
}: {
  overview: ReturnType<typeof useOwnerStatsOverview>;
}) {
  const { t, stats } = overview;
  const afn = t("common.afn");

  return (
    <>
      <Section title={t("owner.weeklyRevenue")}>
        <Card className="gap-2">
          <Text className="self-end text-sm text-muted">{t("owner.tapBar")}</Text>
          <BarChart data={stats?.weekly ?? []} height={120} />
        </Card>
      </Section>

      <Section title={t("owner.breakdownTitle")}>
        <Card className="gap-4">
          <BreakdownGroup
            title={t("owner.revenueByService")}
            items={stats?.byService ?? []}
            unit={afn}
          />
          <BreakdownGroup
            title={t("owner.howPaid")}
            items={stats?.byPayment ?? []}
            unit={afn}
          />
          <BreakdownGroup
            title={t("owner.tripsByDirection")}
            items={stats?.byDirection ?? []}
            money={false}
            suffix={t("owner.tripsSuffix")}
            unit={afn}
          />
        </Card>
      </Section>
    </>
  );
}
