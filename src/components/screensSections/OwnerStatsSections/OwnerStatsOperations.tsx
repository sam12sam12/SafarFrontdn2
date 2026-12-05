import { Text, View } from "react-native";

import { Card } from "@/components/ui/Card";
import { Section } from "@/components/ui/Section";
import type { useOwnerStatsOverview } from "@/hooks/useOwnerStatsOverview";
import { formatNumber } from "@/lib/format";
import { cn } from "@/utils/cn";

function Metric({
  label,
  value,
  hint,
  unit,
  tone,
}: {
  label: string;
  value: string | number;
  hint?: string;
  unit?: string;
  tone?: "default" | "warning";
}) {
  return (
    <View className="flex-1 px-4 py-3">
      <Text className="text-2xs font-bold uppercase tracking-[1px] text-muted" numberOfLines={1}>
        {label}
      </Text>
      <View className="flex-row items-baseline gap-1 mt-1">
        <Text className={cn("text-xl font-bold", tone === "warning" ? "text-warning" : "text-text")}>
          {value}
        </Text>
        {unit ? <Text className="text-2xs font-semibold text-secText">{unit}</Text> : null}
      </View>
      {hint ? (
        <Text className="text-2xs text-muted mt-0.5" numberOfLines={1}>
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

function FleetStatus({ color, label }: { color: string; label: string }) {
  return (
    <View className="flex-row items-center gap-1.5">
      <View className={cn("w-1.5 h-1.5 rounded-full", color)} />
      <Text className="text-xs text-secText">{label}</Text>
    </View>
  );
}

export function OwnerStatsOperations({
  overview,
}: {
  overview: ReturnType<typeof useOwnerStatsOverview>;
}) {
  const { t, today, money, fleet } = overview;
  return (
    <Section title={t("owner.todayOps")}>
      <Card className="p-0 overflow-hidden">
        <View className="flex-row">
          <Metric label={t("owner.departures")} value={today.trips} hint={t("owner.statTripsHint")} />
          <View className="w-px bg-border my-3" />
          <Metric label={t("owner.statOnRoad")} value={today.onRoad} hint={t("owner.statOnRoadHint")} />
        </View>
        <View className="h-px bg-border" />
        <View className="flex-row">
          <Metric
            label={t("owner.awaitingApproval")}
            value={money.pending}
            hint={t("owner.needsReview")}
            tone={money.pending > 0 ? "warning" : "default"}
          />
          <View className="w-px bg-border my-3" />
          <Metric
            label={t("owner.cashToCollect")}
            value={formatNumber(money.toCollect)}
            unit={t("common.afn")}
            hint={t("owner.cashHint")}
            tone={money.toCollect > 0 ? "warning" : "default"}
          />
        </View>
      </Card>
      <Card className="py-3">
        <View className="flex-row items-center justify-between gap-3">
          <Text className="text-sm font-semibold text-text">{t("owner.fleetTitle")}</Text>
          <View className="flex-1 flex-row items-center justify-end gap-3">
            <FleetStatus color="bg-success" label={t("owner.fleetFree", { count: fleet.free })} />
            <FleetStatus
              color="bg-primarySolid"
              label={t("owner.fleetOnTrips", { count: fleet.tripToday })}
            />
            <FleetStatus
              color="bg-warning"
              label={t("owner.fleetOnRoad", { count: fleet.onRoad })}
            />
          </View>
        </View>
      </Card>
    </Section>
  );
}
