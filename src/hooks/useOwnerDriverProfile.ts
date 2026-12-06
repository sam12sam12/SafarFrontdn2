import { useState } from "react";
import { useTranslation } from "react-i18next";

import {
  useDriverQuery,
  useUpdateDriverAvailabilityMutation,
} from "@/lib/queries/driversQueries";
import { useSettlePayoutMutation } from "@/lib/queries/payoutsQueries";
import { useOwnerDriverStatsQuery } from "@/lib/queries/statsQueries";
import { useTripsQuery } from "@/lib/queries/tripsQueries";
import { DEMO_TODAY } from "@/lib/dates";

/** One roster driver: their record, their month, and the trips they're on. */
export function useOwnerDriverProfile(id: string) {
  const { t, i18n } = useTranslation();
  const driverQuery = useDriverQuery(id);
  const { data: driver } = driverQuery;
  const statsQuery = useOwnerDriverStatsQuery(id, "month");
  const { data: stats } = statsQuery;
  const { data: trips } = useTripsQuery();
  const availability = useUpdateDriverAvailabilityMutation();
  const settlement = useSettlePayoutMutation();

  const [payoutOpen, setPayoutOpen] = useState(false);

  const month = (stats?.monthLabel ?? "").split("·")[1]?.trim() ?? "";
  const nextTrips = (trips ?? [])
    .filter((trip) => trip.driverId === driver?.id && trip.date >= DEMO_TODAY)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 4);
  const perTrip = stats?.trips ? Math.round(stats.earned / stats.trips) : 0;
  const joinedYear = driver?.joinedLabel.replace(/[^0-9]/g, "") ?? "";
  const lastPayout = stats?.payouts?.[0];
  const monthStart = `${DEMO_TODAY.slice(0, 7)}-01`;
  const currentPayout = stats?.payouts?.find((payout) => payout.periodStart === monthStart);
  const paidThisMonth = currentPayout?.status === "paid";
  const canTakeTrips = driver?.canTakeTrips ?? true;

  const setCanTakeTrips = (next: boolean) => {
    if (!driver) return;
    availability.mutate({ driverId: driver.id, canTakeTrips: next });
  };

  const recordPayout = (note?: string) => {
    if (!driver) return;
    settlement.mutate(
      {
        driverId: driver.id,
        periodStart: monthStart,
        ...(note?.trim() ? { note: note.trim() } : {}),
      },
      {
        onSuccess: () => setPayoutOpen(false),
      },
    );
  };

  return {
    t,
    i18n,
    driver,
    driverQuery,
    statsQuery,
    stats,
    month,
    monthStart,
    nextTrips,
    perTrip,
    joinedYear,
    permitDays: driver?.permitEndsInDays,
    lastPayout,
    currentPayout,
    paidThisMonth,
    canTakeTrips,
    setCanTakeTrips,
    isTogglingAvailability: availability.isPending,
    availabilityError: availability.isError,
    payoutOpen,
    setPayoutOpen,
    recordPayout,
    isSettling: settlement.isPending,
    settlementError: settlement.isError,
  };
}
