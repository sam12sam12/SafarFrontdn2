import { useRouter } from "expo-router";
import { View } from "react-native";

import { Card } from "@/components/ui/Card";
import { DetailRow } from "@/components/ui/DetailRow";
import { Section } from "@/components/ui/Section";
import { StatTile } from "@/components/ui/StatTile";
import type { useOwnerStatsOverview } from "@/hooks/useOwnerStatsOverview";
import { formatNumber } from "@/lib/format";

/** The live numbers the Trips, Bookings and Drivers tabs used to headline. */
export function OwnerStatsLiveBoard({
  overview,
}: {
  overview: ReturnType<typeof useOwnerStatsOverview>;
}) {
  const router = useRouter();
  const { t, today, money, fleet } = overview;

  return (
    <>
      <Section
        title={t("owner.boardToday")}
        action={t("common.seeAll")}
        onAction={() => router.push("/owner")}
      >
        <View className="flex-row gap-2.5">
          <StatTile
            label={t("owner.statTrips")}
            value={today.trips}
            hint={t("owner.statTripsHint")}
            className="flex-1"
          />
          <StatTile
            label={t("owner.statSeatsSold")}
            value={today.seatsSold}
            hint={t("owner.ofSeats", { count: today.seatsCapacity })}
            className="flex-1"
          />
        </View>
        <View className="flex-row gap-2.5">
          <StatTile
            label={t("owner.statOnRoad")}
            value={today.onRoad}
            hint={t("owner.statOnRoadHint")}
            className="flex-1"
          />
          <StatTile
            label={t("owner.awaitingApproval")}
            value={money.pending}
            hint={t("owner.needsReview")}
            className="flex-1"
          />
        </View>
      </Section>

      <Section
        title={t("owner.moneyTitle")}
        action={t("common.seeAll")}
        onAction={() => router.push("/owner/bookings")}
      >
        <Card className="py-1.5">
          <DetailRow label={t("owner.requestsNew")} value={String(money.pending)} />
          <DetailRow
            className="border-t border-border"
            label={t("owner.tabConfirmed")}
            value={String(money.confirmed)}
          />
          <DetailRow
            className="border-t border-border"
            label={t("owner.toCollectAgency")}
            tone={money.toCollect > 0 ? "warning" : "success"}
            value={`${formatNumber(money.toCollect)} ${t("common.afn")}`}
          />
        </Card>
      </Section>

      <Section
        title={t("owner.fleetTitle")}
        action={t("common.seeAll")}
        onAction={() => router.push("/owner/drivers")}
      >
        <View className="flex-row gap-2.5">
          <StatTile
            label={t("owner.driversTitle")}
            value={fleet.total}
            hint={t("owner.driversUnit")}
            className="flex-1"
          />
          <StatTile label={t("owner.countOnRoad")} value={fleet.onRoad} className="flex-1" />
        </View>
        <View className="flex-row gap-2.5">
          <StatTile label={t("owner.countTripToday")} value={fleet.tripToday} className="flex-1" />
          <StatTile
            label={t("owner.countFree")}
            value={fleet.free}
            tone="success"
            className="flex-1"
          />
        </View>
      </Section>
    </>
  );
}
