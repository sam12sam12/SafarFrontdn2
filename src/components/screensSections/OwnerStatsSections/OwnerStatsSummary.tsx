import { View } from "react-native";

import { GradientHero, HeroTile } from "@/components/owner/GradientHero";
import { StatTile } from "@/components/ui/StatTile";
import type { useOwnerStatsOverview } from "@/hooks/useOwnerStatsOverview";
import { formatNumber } from "@/lib/format";

import { STATS_RANGE_LABEL } from "./statsRange";

/** The period's financial result first, then the four demand numbers that
 * explain it. No repeated fleet/board tiles — those belong further down. */
export function OwnerStatsSummary({ overview }: { overview: ReturnType<typeof useOwnerStatsOverview> }) {
  const { t, range, stats, revenue, driverPay, net, netMarginPct, seatFillPct } = overview;
  const bookings = stats?.bookings ?? 0;
  const cancelled = stats?.cancelled ?? 0;

  return (
    <>
      <GradientHero
        icon="payments"
        eyebrow={t("owner.revenuePeriod", { period: t(STATS_RANGE_LABEL[range]) })}
        amount={formatNumber(revenue)}
        unit={t("common.afn")}
        subline={t("owner.netMarginHint", { pct: netMarginPct })}
      >
        <View className="flex-row gap-2 mt-4">
          <HeroTile
            label={t("owner.driverPay")}
            value={`${formatNumber(Math.round(driverPay))} ${t("common.afn")}`}
          />
          <HeroTile
            label={t("owner.netRetained")}
            value={`${formatNumber(Math.round(net))} ${t("common.afn")}`}
          />
        </View>
      </GradientHero>

      <View className="flex-row gap-2.5 mt-3">
        <StatTile
          label={t("owner.statTrips")}
          value={stats?.trips ?? 0}
          hint={t("owner.seatsOffered", { count: overview.seatsCapacity })}
          className="flex-1"
        />
        <StatTile
          label={t("owner.statSeatsSold")}
          value={overview.seatsSold}
          hint={t("owner.seatFillHint", { pct: seatFillPct })}
          className="flex-1"
        />
      </View>
      <View className="flex-row gap-2.5 mt-2.5">
        <StatTile
          label={t("owner.statAvgBooking")}
          value={formatNumber(stats?.avgBookingValue ?? 0)}
          unit={t("common.afn")}
          hint={t("owner.bookingsHint", { count: Math.max(bookings - cancelled, 0) })}
          className="flex-1"
        />
        <StatTile
          label={t("owner.cancelled")}
          value={cancelled}
          hint={t("owner.cancelledOf", { pct: stats?.cancelledPct ?? 0, count: bookings })}
          className="flex-1"
        />
      </View>
    </>
  );
}
