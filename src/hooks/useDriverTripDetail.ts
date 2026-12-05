import { useLocalSearchParams } from "expo-router";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import type { TripStatus } from "@/lib/api/types";
import { corridorStops } from "@/lib/corridor";
import { useMyDriverTripQuery } from "@/lib/queries/driverAppQueries";
import { useDriverQuery } from "@/lib/queries/driversQueries";

export type StopState = "done" | "passed" | "active" | "upcoming";

export type DriverTripAction = {
  status: "boarding" | "on-road" | "completed";
  label: string;
  icon: "play-arrow" | "directions-bus" | "check-circle";
  tone: "primary" | "success";
};

export function useDriverTripDetail() {
  const { t, i18n } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const detailQuery = useMyDriverTripQuery(id);
  const { trip, seats, bookings = [] } = detailQuery.data ?? {};
  const { data: driver } = useDriverQuery(trip?.driverId);

  const loading = detailQuery.isLoading || !trip;

  const status: TripStatus = trip?.status ?? "scheduled";
  const live = status === "on-road";
  const boarding = status === "boarding";
  const done = status === "completed";
  const canBoard = boarding || live;
  const arriveLabel = `${trip?.arriveTime ?? "01:15"} ${trip?.arrivePeriod ?? "PM"}`;

  const stopStates: StopState[] = live
    ? ["done", "upcoming", "upcoming", "upcoming"]
    : done
      ? ["done", "done", "done", "done"]
      : boarding
        ? ["active", "upcoming", "upcoming", "upcoming"]
        : ["upcoming", "upcoming", "upcoming", "upcoming"];

  const stops = (trip ? corridorStops(trip) : []).map((stop, index) => ({
    city: t(`common.${stop.city.toLowerCase()}`),
    time: `${stop.time} ${stop.period}`,
    state: stopStates[index],
    note: undefined,
  }));

  const cash = useMemo(() => {
    let collected = 0;
    let due = 0;
    for (const booking of bookings) {
      if (booking.status !== "confirmed") continue;
      if (booking.paymentCollectedAt) collected += booking.amount;
      else due += booking.amount;
    }
    return { collected, due, total: collected + due };
  }, [bookings]);

  const action: DriverTripAction | null =
    status === "scheduled" || status === "full"
      ? {
          status: "boarding",
          label: t("driver.actions.startBoarding"),
          icon: "play-arrow",
          tone: "primary",
        }
      : status === "boarding"
        ? {
            status: "on-road",
            label: t("driver.actions.depart"),
            icon: "directions-bus",
            tone: "primary",
          }
        : status === "on-road"
          ? {
              status: "completed",
              label: t("driver.actions.complete"),
              icon: "check-circle",
              tone: "success",
            }
          : null;

  return {
    t,
    i18n,
    detailQuery,
    tripQuery: detailQuery,
    trip,
    seats: seats ?? [],
    driver,
    bookings,
    loading,
    isError: detailQuery.isError,
    refetch: detailQuery.refetch,
    isRefetching: detailQuery.isRefetching,
    status,
    live,
    boarding,
    done,
    canBoard,
    arriveLabel,
    stops,
    cash,
    action,
  };
}

export type DriverTripDetailScreen = ReturnType<typeof useDriverTripDetail>;
