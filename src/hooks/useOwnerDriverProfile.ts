import { useState } from "react";
import { useTranslation } from "react-i18next";

import { useDriverQuery } from "@/lib/queries/driversQueries";
import { useDriverStatsQuery } from "@/lib/queries/statsQueries";
import { useTripsQuery } from "@/lib/queries/tripsQueries";
import { DEMO_TODAY } from "@/lib/dates";

/** One roster driver: their record, their month, and the trips they're on. */
export function useOwnerDriverProfile(id: string) {
  const { t, i18n } = useTranslation();
  const driverQuery = useDriverQuery(id);
  const { data: driver } = driverQuery;
  const { data: stats } = useDriverStatsQuery("month");
  const { data: trips } = useTripsQuery();

  const [canTakeTrips, setCanTakeTrips] = useState(true);
  const [paidThisMonth, setPaidThisMonth] = useState(false);

  const month = (stats?.monthLabel ?? "").split("·")[1]?.trim() ?? "";
  const nextTrips = (trips ?? [])
    .filter((trip) => trip.driverId === driver?.id && trip.date >= DEMO_TODAY)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 4);
  const perTrip = stats?.trips ? Math.round(stats.earned / stats.trips) : 1500;
  const joinedYear = driver?.joinedLabel.replace(/[^0-9]/g, "") ?? "";
  const lastPayout = stats?.payouts?.[0];

  return {
    t,
    i18n,
    driver,
    driverQuery,
    stats,
    month,
    nextTrips,
    perTrip,
    joinedYear,
    permitDays: driver?.permitEndsInDays,
    lastPayout,
    canTakeTrips,
    setCanTakeTrips,
    paidThisMonth,
    setPaidThisMonth,
  };
}
