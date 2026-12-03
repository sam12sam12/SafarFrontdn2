import { View } from "react-native";

import { GradientHero, HeroTile } from "@/components/owner/GradientHero";
import { Segmented, type SegmentOption } from "@/components/ui/Segmented";
import { StatTile } from "@/components/ui/StatTile";
import type { useOwnerStatsOverview } from "@/hooks/useOwnerStatsOverview";
import { formatNumber } from "@/lib/format";
import type { StatsRange } from "@/lib/queries/statsQueries";

export function OwnerStatsSummary({ overview }: { overview: ReturnType<typeof useOwnerStatsOverview> }) {
  const { t, range, setRange, stats, revenue, driverPay, net } = overview;

  const ranges: SegmentOption<StatsRange>[] = [
    { label: t("owner.rangeWeek"), value: "week" },
    { label: t("owner.rangeMonth"), value: "month" },
    { label: t("owner.rangeYear"), value: "year" },
  ];

  return (
    <>
      <Segmented options={ranges} value={range} onChange={(value) => setRange(value as StatsRange)} />

      {/* Revenue hero — the period's money at a glance */}
      <GradientHero
        className="mt-3"
        icon="payments"
        eyebrow={stats?.monthLabel ?? ""}
        amount={formatNumber(revenue)}
        unit={t("common.afn")}
      >
        <View className="flex-row gap-2 mt-4">
          <HeroTile
            label={t("owner.driverPay")}
            value={`${formatNumber(driverPay)} ${t("common.afn")}`}
          />
          <HeroTile label={t("owner.netRetained")} value={`${formatNumber(net)} ${t("common.afn")}`} />
        </View>
      </GradientHero>

      <View className="flex-row gap-2.5 mt-3">
        <StatTile
          label={t("owner.statTrips")}
          value={stats?.trips ?? 0}
          hint={t("owner.perCar", { value: ((stats?.trips ?? 0) / 10).toFixed(1) })}
          className="flex-1"
        />
        <StatTile
          label={t("owner.statSeatsSold")}
          value={stats?.seatsSold ?? 0}
          hint={t("owner.ofSeats", { count: stats?.seatsCapacity ?? 0 })}
          className="flex-1"
        />
      </View>
      <View className="flex-row gap-2.5 mt-2.5">
        <StatTile
          label={t("owner.carsFull")}
          value={`${stats?.carsFullPct ?? 0}%`}
          hint={t("owner.averageSeatFill")}
          className="flex-1"
        />
        <StatTile
          label={t("owner.cancelled")}
          value={stats?.cancelled ?? 0}
          hint={t("owner.cancelledHint", { pct: stats?.cancelledPct ?? 0 })}
          className="flex-1"
        />
      </View>
    </>
  );
}
