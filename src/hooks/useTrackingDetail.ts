import { useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";

import { corridorStops } from "@/lib/corridor";
import { useDriverQuery } from "@/lib/queries/driversQueries";
import { useTripQuery } from "@/lib/queries/tripsQueries";

export type MilestoneState = "done" | "active" | "upcoming";

export function useTrackingDetail() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const tripQuery = useTripQuery(id);
  const { data: trip } = tripQuery;
  const driverQuery = useDriverQuery(trip?.driverId);
  const { data: driver } = driverQuery;

  const progress = trip?.progress ?? 45;

  // Milestones walk the corridor in this leg's direction, not a fixed Kandahar → Kabul list.
  const milestones = (trip ? corridorStops(trip) : []).map((stop, index, all) => ({
    title:
      stop.role === "origin"
        ? t("trip.boarded")
        : stop.role === "checkpoint"
          ? t("trip.qalat")
          : stop.role === "rest"
            ? t("trip.ghazni")
            : t("trip.terminalTitle", { city: t(`common.${stop.city.toLowerCase()}`) }),
    detail:
      stop.role === "origin"
        ? trip!.boardingPoint
        : stop.role === "checkpoint"
          ? t("trip.qalatDetail")
          : stop.role === "rest"
            ? t("trip.ghazniDetail")
            : t("trip.terminalDetail"),
    time: `${stop.time} ${stop.period}`,
    state: (index === 0
      ? "done"
      : index === all.length - 1
        ? "upcoming"
        : index === 2
          ? "active"
          : "done") as MilestoneState,
  }));

  return {
    t,
    tripQuery,
    driverQuery,
    trip,
    driver,
    progress,
    milestones,
    loading: tripQuery.isLoading || !trip,
  };
}

export type TrackingDetail = ReturnType<typeof useTrackingDetail>;
