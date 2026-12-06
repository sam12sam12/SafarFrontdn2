import { Text, View } from "react-native";

import { RouteTimeline } from "@/components/passenger/RouteTimeline";
import { Card } from "@/components/ui/Card";
import { DetailRow } from "@/components/ui/DetailRow";
import type { OwnerTripDetailScreen } from "@/hooks/useOwnerTripDetail";

export function OwnerTripMoneyCard({ screen }: { screen: OwnerTripDetailScreen }) {
  const { t, booked, pendingAmount, pendingCount, paid, allSold } = screen;

  return (
    <Card>
      <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted mb-1">
        {t("owner.money")}
      </Text>
      <DetailRow
        label={t("owner.bookedSoFar")}
        value={`${booked.toLocaleString("en-US")} ${t("common.afn")}`}
      />
      {pendingCount > 0 ? (
        <DetailRow
          className="border-t border-border"
          label={t("owner.pendingRequestsCount", { count: pendingCount })}
          value={`${pendingAmount.toLocaleString("en-US")} ${t("common.afn")}`}
          tone="warning"
        />
      ) : null}
      <DetailRow
        className="border-t border-border"
        		label={t("owner.collected")}
        value={`${paid.toLocaleString("en-US")} ${t("common.afn")}`}
      />
      <DetailRow
        className="border-t border-border"
        label={t("owner.toCollectAgency")}
        value={`${(booked - paid).toLocaleString("en-US")} ${t("common.afn")}`}
        tone="warning"
      />
      <DetailRow
        className="border-t border-border"
        label={t("owner.ifAllSeatsSell")}
        value={`${allSold.toLocaleString("en-US")} ${t("common.afn")}`}
        valueClassName="font-bold"
      />
    </Card>
  );
}

export function OwnerTripMilestonesCard({ screen }: { screen: OwnerTripDetailScreen }) {
  const { t, live, done, stops } = screen;

  return (
    <Card>
      <View className="flex-row items-center justify-between mb-1">
        <Text className="text-lg font-bold text-text">{t("trip.milestones")}</Text>
        		<Text className="text-sm font-semibold text-primary">
          {done
            ? t("trip.completed")
            : live
              ? t("owner.statusOnRoad")
              : t("trip.scheduled")}
        </Text>
      </View>
      <RouteTimeline stops={stops} />
    </Card>
  );
}
