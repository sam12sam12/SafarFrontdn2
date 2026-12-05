import { useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";

import { corridorStops } from "@/lib/corridor";
import { to24Hour } from "@/lib/format";
import { useDriverQuery } from "@/lib/queries/driversQueries";
import { useTripQuery } from "@/lib/queries/tripsQueries";

export type MilestoneState = "done" | "active" | "upcoming";

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

/** Position between departure and arrival, from the clock. This is labelled
 * estimated in the UI because there is no live vehicle feed. */
function scheduleProgress(trip: {
  date: string;
  departTime: string;
  departPeriod: string;
  arriveTime: string;
  arrivePeriod: string;
  status: string;
}) {
  if (trip.status === "completed") return 100;
  if (trip.status === "boarding") return 2;
  if (trip.status !== "on-road") return 0;

  const start = new Date(`${trip.date}T${to24Hour(trip.departTime, trip.departPeriod)}:00`);
  const end = new Date(`${trip.date}T${to24Hour(trip.arriveTime, trip.arrivePeriod)}:00`);
  if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime())) return 0;
  if (end.getTime() <= start.getTime()) end.setDate(end.getDate() + 1);

  const fraction = (Date.now() - start.getTime()) / (end.getTime() - start.getTime());
  return Math.round(clamp(fraction * 100, 3, 97));
}

export function useTrackingDetail() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const tripQuery = useTripQuery(id);
  const { data: trip } = tripQuery;
  const driverQuery = useDriverQuery(trip?.driverId);
  const { data: driver } = driverQuery;

  // A dispatcher-set progress is used when present; otherwise the schedule is
  // the only honest source. Both are shown as estimates, never "live GPS".
  const progress = trip ? (trip.progress ?? scheduleProgress(trip)) : 0;

  const stops = trip ? corridorStops(trip) : [];
  const milestones = stops.map((stop, index, all) => {
    const threshold = (index / Math.max(all.length - 1, 1)) * 100;
    const state: MilestoneState =
      progress >= threshold + 6 ? "done" : progress >= threshold - 12 ? "active" : "upcoming";
    return {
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
      state,
    };
  });

  return {
    t,
    tripQuery,
    driverQuery,
    trip,
    driver,
    progress,
    estimated: true,
    milestones,
    loading: tripQuery.isLoading || !trip,
  };
}

export type TrackingDetail = ReturnType<typeof useTrackingDetail>;
