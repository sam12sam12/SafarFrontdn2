import { useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { type WhenValue, timeValueToMinutes } from "@/components/ui/WhenFilterSheet";
import { useRefreshQueries } from "@/hooks/useRefreshQueries";
import type { City, ServiceType } from "@/lib/api/types";
import { formatRelativeDay, isPastDay, isSameDay, isToday } from "@/lib/dates";
import { to24Hour } from "@/lib/format";
import { useTripsQuery } from "@/lib/queries/tripsQueries";
import { refreshPassengerHome } from "@/utils/helpers/refreshers";

export type SortValue = "earliest" | "price";
export type ServiceFilter = ServiceType | "all";
export type RouteFilter = "all" | "to-kabul" | "to-kandahar";

function tripDepartMinutes(time: string, period: string) {
  const [h, m] = to24Hour(time, period).split(":").map(Number);
  return h * 60 + m;
}

/** The home search. Route, service and date are filtered by the API (so a
 * larger schedule does not get downloaded and filtered in memory); seats,
 * departure time and sorting stay client-side because they depend on the
 * response. */
export function usePassengerSearch() {
  const { t, i18n } = useTranslation();
  const params = useLocalSearchParams<{ from?: string; to?: string; date?: string }>();

  // The home screen remounts when a "book again" link changes these params,
  // so they seed the filters directly rather than being copied in an effect.
  const [route, setRoute] = useState<RouteFilter>(
    params.from === "Kandahar" && params.to === "Kabul"
      ? "to-kabul"
      : params.from === "Kabul" && params.to === "Kandahar"
        ? "to-kandahar"
        : "all",
  );
  const [service, setService] = useState<ServiceFilter>("all");
  // `null` is "no seat constraint": every departure shows until the passenger
  // asks for a minimum. A number is a floor (at least N free seats), never a
  // ceiling — asking for 2 seats must still show a car with 4 free.
  const [seats, setSeats] = useState<number | null>(null);
  const [when, setWhen] = useState<WhenValue>({ date: params.date ?? null, time: null });
  const [sort, setSort] = useState<SortValue>("earliest");

  const [routeSheet, setRouteSheet] = useState(false);
  const [serviceSheet, setServiceSheet] = useState(false);
  const [seatsSheet, setSeatsSheet] = useState(false);
  const [whenSheet, setWhenSheet] = useState(false);
  const [sortSheet, setSortSheet] = useState(false);

  const from: City | undefined =
    route === "to-kabul" ? "Kandahar" : route === "to-kandahar" ? "Kabul" : undefined;
  const to: City | undefined =
    route === "to-kabul" ? "Kabul" : route === "to-kandahar" ? "Kandahar" : undefined;

  const tripsQuery = useTripsQuery({
    ...(from ? { from } : {}),
    ...(to ? { to } : {}),
    ...(service !== "all" ? { service } : {}),
    ...(when.date ? { date: when.date } : {}),
  });
  const { isRefreshing, onRefresh } = useRefreshQueries(refreshPassengerHome());
  const trips = tripsQuery.data;

  const results = useMemo(() => {
    const afterMinutes = timeValueToMinutes(when.time);
    const items = (trips ?? []).filter((trip) => {
      if (trip.status === "draft" || trip.status === "needs-driver" || trip.status === "completed")
        return false;
      if (isPastDay(trip.date)) return false;
      // A departure earlier today has already left; it is not bookable even
      // though its date still reads "today".
      const now = new Date();
      if (
        isToday(trip.date) &&
        tripDepartMinutes(trip.departTime, trip.departPeriod) < now.getHours() * 60 + now.getMinutes()
      )
        return false;
      if (route === "to-kabul" && !(trip.from === "Kandahar" && trip.to === "Kabul")) return false;
      if (route === "to-kandahar" && !(trip.from === "Kabul" && trip.to === "Kandahar")) return false;
      if (service !== "all" && trip.service !== service) return false;
      if (seats !== null && Math.max(trip.seatsTotal - trip.seatsBooked, 0) < seats) return false;
      if (when.date && !isSameDay(trip.date, when.date)) return false;
      if (afterMinutes !== null && tripDepartMinutes(trip.departTime, trip.departPeriod) < afterMinutes)
        return false;
      return true;
    });
    const liveRank = (status: string) =>
      status === "on-road" ? 0 : status === "boarding" ? 1 : 2;
    return [...items].sort((a, b) =>
      sort === "price"
        ? a.price - b.price
        : liveRank(a.status) - liveRank(b.status) ||
          a.date.localeCompare(b.date) ||
          a.departTime.localeCompare(b.departTime) ||
          a.code.localeCompare(b.code),
    );
  }, [trips, sort, route, service, seats, when]);

  const anyFilterActive =
    route !== "all" ||
    service !== "all" ||
    seats !== null ||
    when.date !== null ||
    when.time !== null ||
    sort !== "earliest";

  const clearAllFilters = () => {
    setRoute("all");
    setService("all");
    setSeats(null);
    setWhen({ date: null, time: null });
    setSort("earliest");
  };

  const tryTomorrow = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const month = String(tomorrow.getMonth() + 1).padStart(2, "0");
    const day = String(tomorrow.getDate()).padStart(2, "0");
    setWhen({ date: `${tomorrow.getFullYear()}-${month}-${day}`, time: null });
  };

  const routeLabel =
    route === "all"
      ? t("home.routeTitle")
      : route === "to-kabul"
        ? `${t("common.kandahar")} → ${t("common.kabul")}`
        : `${t("common.kabul")} → ${t("common.kandahar")}`;
  const serviceLabel =
    service === "all" ? t("home.serviceTitle") : service === "vip" ? "VIP" : t("home.shared");
  const sortLabel = sort === "price" ? t("search.lowestPrice") : t("search.earliest");
  const whenActive = when.date !== null || when.time !== null;
  const timeText = when.time ? `${when.time.time} ${when.time.period}` : null;
  const whenLabel = !whenActive
    ? t("home.whenTitle")
    : when.date && timeText
      ? `${formatRelativeDay(when.date, i18n.language)} · ${timeText}`
      : when.date
        ? formatRelativeDay(when.date, i18n.language)
        : t("home.afterTime", { time: timeText });

  return {
    t,
    tripsQuery,
    results,
    anyFilterActive,
    clearAllFilters,
    tryTomorrow,
    labels: { routeLabel, serviceLabel, sortLabel, whenLabel },
    filters: {
      route,
      setRoute,
      service,
      setService,
      seats,
      setSeats,
      when,
      setWhen,
      sort,
      setSort,
    },
    sheets: {
      routeSheet,
      setRouteSheet,
      serviceSheet,
      setServiceSheet,
      seatsSheet,
      setSeatsSheet,
      whenSheet,
      setWhenSheet,
      sortSheet,
      setSortSheet,
    },
    refreshing: isRefreshing,
    refresh: onRefresh,
  };
}

export type PassengerSearch = ReturnType<typeof usePassengerSearch>;
