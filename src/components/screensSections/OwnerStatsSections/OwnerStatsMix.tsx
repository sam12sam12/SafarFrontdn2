import { Text, View } from "react-native";

import { Card } from "@/components/ui/Card";
import { SplitBar } from "@/components/ui/Progress";
import { Section } from "@/components/ui/Section";
import type { useOwnerStatsOverview } from "@/hooks/useOwnerStatsOverview";
import { formatNumber } from "@/lib/format";
import { cn } from "@/utils/cn";

type Bar = { label: string; value: number; pct: number };

function MixGroup({
  title,
  items,
  unit,
  tone,
}: {
  title: string;
  items: Bar[];
  unit: string;
  tone: "blue" | "teal";
}) {
  return (
    <View className="gap-3">
      <Text className="text-2xs font-bold uppercase tracking-[1px] text-muted">{title}</Text>
      {items.map((item) => (
        <View key={item.label} className="gap-1.5">
          <View className="flex-row items-center justify-between gap-3">
            <Text className="flex-1 text-base-lg font-semibold text-text" numberOfLines={1}>
              {item.label}
            </Text>
            <Text className="text-sm text-secText">
              {formatNumber(item.value)} {unit} · {item.pct}%
            </Text>
          </View>
          <SplitBar pct={item.pct} tone={tone} />
        </View>
      ))}
      {items.length === 0 ? <Text className="text-sm text-muted">—</Text> : null}
    </View>
  );
}

/** Where the money came from, then the routes that carried the demand. */
export function OwnerStatsMix({ overview }: { overview: ReturnType<typeof useOwnerStatsOverview> }) {
  const { t, stats } = overview;
  const afn = t("common.afn");
  const routes = (stats?.byDirection ?? []).slice(0, 4);

  return (
    <>
      <Section title={t("owner.revenueMix")}>
        <Card className="gap-4">
          <MixGroup
            title={t("owner.revenueByService")}
            items={stats?.byService ?? []}
            unit={afn}
            tone="blue"
          />
          <View className="h-px bg-border" />
          <MixGroup
            title={t("owner.howPaid")}
            items={stats?.byPayment ?? []}
            unit={afn}
            tone="teal"
          />
        </Card>
      </Section>

      <Section title={t("owner.popularRoutes")}>
        <Card className="p-0 overflow-hidden">
          {routes.map((route, index) => (
            <View
              key={route.label}
              className={cn("flex-row items-center gap-3 px-4 py-3", index > 0 && "border-t border-border")}
            >
              <Text className="w-4 text-sm font-bold text-muted">{index + 1}</Text>
              <View className="flex-1 gap-1.5">
                <Text className="text-base-lg font-semibold text-text" numberOfLines={1}>
                  {route.label}
                </Text>
                <SplitBar pct={route.pct} tone="teal" />
              </View>
              <View className="items-end">
                <Text className="text-sm font-semibold text-text">{route.value}</Text>
                <Text className="text-2xs text-muted">
                  {t("owner.tripsSuffix")} · {route.pct}%
                </Text>
              </View>
            </View>
          ))}
          {routes.length === 0 ? (
            <Text className="text-sm text-muted px-4 py-5">{t("owner.noDataPeriod")}</Text>
          ) : null}
        </Card>
      </Section>
    </>
  );
}
