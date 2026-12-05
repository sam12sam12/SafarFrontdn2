import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { type WhenValue, timeValueToMinutes } from "@/components/ui/WhenFilterSheet";
import { useRefreshQueries } from "@/hooks/useRefreshQueries";
import type { ServiceType } from "@/lib/api/types";
import { formatRelativeDay, isPastDay, isSameDay, isToday } from "@/lib/dates";
import { to24Hour } from "@/lib/format";
import { useDriversQuery } from "@/lib/queries/driversQueries";
import { useTripsQuery } from "@/lib/queries/tripsQueries";
import { refreshPassengerHome } from "@/utils/helpers/refreshers";

export type SortValue = "earliest" | "price";
export type ServiceFilter = ServiceType | "all";
export type RouteFilter = "all" | "to-kabul" | "to-kandahar";

function tripDepartMinutes(time: string, period: string) {
  const [h, m] = to24Hour(time, period).split(":").map(Number);
  return h * 60 + m;
}

/** The home search: five filters over the published departures, all applied
 * client-side against the one trips query every tab already shares. */
export function usePassengerSearch() {
  const { t, i18n } = useTranslation();

  const [route, setRoute] = useState<RouteFilter>("all");
  const [service, setService] = useState<ServiceFilter>("all");
  const [seats, setSeats] = useState(1);
  const [when, setWhen] = useState<WhenValue>({ date: null, time: null });
  const [sort, setSort] = useState<SortValue>("earliest");

  const [routeSheet, setRouteSheet] = useState(false);
  const [serviceSheet, setServiceSheet] = useState(false);
  const [seatsSheet, setSeatsSheet] = useState(false);
  const [whenSheet, setWhenSheet] = useState(false);
  const [sortSheet, setSortSheet] = useState(false);

  const tripsQuery = useTripsQuery();
  const driversQuery = useDriversQuery();
  const { isRefreshing, onRefresh } = useRefreshQueries(refreshPassengerHome());
  const trips = tripsQuery.data;
  const drivers = driversQuery.data;

  const results = useMemo(() => {
    const afterMinutes = timeValueToMinutes(when.time);
    const items = (trips ?? []).filter((trip) => {
      if (trip.status === "draft" || trip.status === "needs-driver" || trip.status === "completed")
        return false;
      if (isPastDay(trip.date)) return false; // only now / future, never past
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
      if (Math.max(trip.seatsTotal - trip.seatsBooked, 0) < seats) return false;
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
    seats > 1 ||
    when.date !== null ||
    when.time !== null ||
    sort !== "earliest";

  const clearAllFilters = () => {
    setRoute("all");
    setService("all");
    setSeats(1);
    setWhen({ date: null, time: null });
    setSort("earliest");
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
    driversQuery,
    results,
    drivers,
    anyFilterActive,
    clearAllFilters,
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
