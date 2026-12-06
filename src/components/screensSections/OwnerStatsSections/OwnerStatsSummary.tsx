import { View } from "react-native";

import { GradientHero, HeroTile } from "@/components/owner/GradientHero";
import { StatTile } from "@/components/ui/StatTile";
import type { useOwnerStatsOverview } from "@/hooks/useOwnerStatsOverview";
import { formatNumber } from "@/lib/format";

import { STATS_RANGE_LABEL } from "./statsRange";

/** The period's money in four definitions, then demand. Pending requests are
 * shown as a queue, never mixed into revenue. */
export function OwnerStatsSummary({ overview }: { overview: ReturnType<typeof useOwnerStatsOverview> }) {
  const {
    t,
    range,
    stats,
    booked,
    collected,
    pendingAmount,
    pendingBookings,
    driverShare,
    driverBalance,
    seatFillPct,
  } = overview;
  const cancelled = stats?.cancelled ?? 0;
  const rejected = stats?.rejected ?? 0;

  return (
    <>
      <GradientHero
        icon="payments"
        eyebrow={t("owner.collectedPeriod", { period: t(STATS_RANGE_LABEL[range]) })}
        amount={formatNumber(collected)}
        unit={t("common.afn")}
        subline={t("owner.bookedHint", { amount: formatNumber(booked) })}
      >
        <View className="flex-row gap-2 mt-4">
          <HeroTile
            label={t("owner.driverShare")}
            value={`${formatNumber(Math.round(driverShare))} ${t("common.afn")}`}
          />
          <HeroTile
            label={t("owner.driverBalance")}
            value={`${formatNumber(Math.round(driverBalance))} ${t("common.afn")}`}
          />
        </View>
      </GradientHero>

      <View className="flex-row gap-2.5 mt-3">
        <StatTile
          label={t("owner.booked")}
          value={formatNumber(booked)}
          unit={t("common.afn")}
          hint={t("owner.bookedTripsHint", { count: stats?.trips ?? 0 })}
          className="flex-1"
        />
        <StatTile
          label={t("owner.pendingRequests")}
          value={pendingBookings}
          hint={`${formatNumber(pendingAmount)} ${t("common.afn")}`}
          className="flex-1"
        />
      </View>
      <View className="flex-row gap-2.5 mt-2.5">
        <StatTile
          label={t("owner.statSeatsSold")}
          value={overview.seatsSold}
          hint={t("owner.seatFillHint", { pct: seatFillPct })}
          className="flex-1"
        />
        <StatTile
          label={t("owner.cancelled")}
          value={cancelled}
          hint={t("owner.cancelledOfWithRejected", {
            pct: stats?.cancelledPct ?? 0,
            count: stats?.bookings ?? 0,
            rejected,
          })}
          className="flex-1"
        />
      </View>
    </>
  );
}
