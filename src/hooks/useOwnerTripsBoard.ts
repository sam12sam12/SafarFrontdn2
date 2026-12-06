import { useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import type {
  KindFilter,
  RouteFilter,
  StatusFilter,
} from "@/components/owner/OwnerTripFilterSheets";
import { useRefreshQueries } from "@/hooks/useRefreshQueries";
import { useBookingsQuery } from "@/lib/queries/bookingsQueries";
import { useDriversQuery } from "@/lib/queries/driversQueries";
import { useUnreadCountQuery } from "@/lib/queries/notificationsQueries";
import { useTripsQuery } from "@/lib/queries/tripsQueries";
import { DEMO_TODAY, formatRelativeDay } from "@/lib/dates";
import { to24Hour } from "@/lib/format";
import { refreshOwnerTripsBoard } from "@/utils/helpers/refreshers";

const KIND_LABEL_KEY: Record<Exclude<KindFilter, "all">, string> = {
  shared: "owner.bookingFilterShared",
  vip: "owner.bookingFilterVip",
};

const STATUS_LABEL_KEY: Record<Exclude<StatusFilter, "all">, string> = {
  "on-road": "owner.filterOnRoad",
  boarding: "owner.filterBoarding",
  scheduled: "owner.filterScheduled",
  full: "owner.filterFull",
  "needs-driver": "owner.filterNeedsDriver",
};

/**
 * The owner's departure board for one day: the filters, the chip labels, the
 * next departure to highlight, and everything below it.
 */
export function useOwnerTripsBoard() {
  const { t, i18n } = useTranslation();
  const { status: statusParam } = useLocalSearchParams<{ status?: string }>();

  const [day, setDay] = useState(DEMO_TODAY);
  const [routeFilter, setRouteFilter] = useState<RouteFilter>("all");
  const [kindFilter, setKindFilter] = useState<KindFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(
    statusParam === "needs-driver" ? "needs-driver" : "all",
  );

  const [dateSheet, setDateSheet] = useState(false);
  const [routeSheet, setRouteSheet] = useState(false);
  const [kindSheet, setKindSheet] = useState(false);
  const [statusSheet, setStatusSheet] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");

  const tripsQuery = useTripsQuery({
    status: ["scheduled", "boarding", "on-road", "full", "needs-driver", "draft"],
  });
  const driversQuery = useDriversQuery();
  const bookingsQuery = useBookingsQuery("owner");
  const { isRefreshing, onRefresh } = useRefreshQueries(refreshOwnerTripsBoard());
  const { count: unread } = useUnreadCountQuery("owner");

  const trips = tripsQuery.data;
  const drivers = driversQuery.data;
  const bookings = bookingsQuery.data;
  const pending = (bookings ?? []).filter((booking) => booking.status === "new");
  const pendingAmount = pending.reduce((sum, booking) => sum + booking.amount, 0);
  const cashDue = (bookings ?? [])
    .filter(
      (booking) =>
        (booking.status === "confirmed" || booking.status === "completed") &&
        booking.paymentStatus === "unpaid" &&
        !booking.paymentCollectedAt,
    )
    .reduce((sum, booking) => sum + booking.amount, 0);
  const needsDriverCount = (trips ?? []).filter((trip) => trip.status === "needs-driver").length;

  const onDay = useMemo(
    () => (trips ?? []).filter((trip) => trip.date === day && trip.status !== "completed"),
    [trips, day],
  );

  // The departure leaving next, highlighted above the board — the on-road car
  // is already gone, so the soonest pending departure is the one to show.
  const upcoming = useMemo(() => {
    const ranked = [...onDay].sort((a, b) =>
      `${a.date}${to24Hour(a.departTime, a.departPeriod)}`.localeCompare(
        `${b.date}${to24Hour(b.departTime, b.departPeriod)}`,
      ),
    );
    return ranked.find((trip) => trip.status !== "on-road") ?? ranked[0];
  }, [onDay]);

  const visible = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return onDay.filter((trip) => {
      if (routeFilter === "to-kabul" && !(trip.from === "Kandahar" && trip.to === "Kabul"))
        return false;
      if (routeFilter === "to-kandahar" && !(trip.from === "Kabul" && trip.to === "Kandahar"))
        return false;
      if (kindFilter !== "all" && trip.service !== kindFilter) return false;
      if (statusFilter !== "all" && trip.status !== statusFilter) return false;

      if (!needle) return true;
      const driver = drivers?.find((item) => item.id === trip.driverId);
      const captain = driver?.name ?? trip.driver?.name ?? "";
      return (
        trip.code.toLowerCase().includes(needle) ||
        trip.from.toLowerCase().includes(needle) ||
        trip.to.toLowerCase().includes(needle) ||
        captain.toLowerCase().includes(needle)
      );
    });
  }, [onDay, routeFilter, kindFilter, statusFilter, search, drivers]);

  const routeChipLabel =
    routeFilter === "all"
      ? t("owner.filterRoute")
      : routeFilter === "to-kabul"
        ? `${t("common.kandahar")} → ${t("common.kabul")}`
        : `${t("common.kabul")} → ${t("common.kandahar")}`;

  const kindChipLabel =
    kindFilter === "all" ? t("owner.filterKind") : t(KIND_LABEL_KEY[kindFilter]);

  const statusChipLabel =
    statusFilter === "all" ? t("owner.filterStatus") : t(STATUS_LABEL_KEY[statusFilter]);

  const anyFilterActive =
    routeFilter !== "all" || kindFilter !== "all" || statusFilter !== "all";

  const clearFilters = () => {
    setRouteFilter("all");
    setKindFilter("all");
    setStatusFilter("all");
  };

  const driverOf = (driverId?: string) => drivers?.find((driver) => driver.id === driverId);

  return {
    t,
    i18n,
    tripsQuery,
    driversQuery,
    unread,
    tripCount: onDay.length,
    bookingsQuery,
    pendingCount: pending.length,
    pendingAmount,
    cashDue,
    needsDriverCount,
    day,
    setDay,
    search,
    setSearch,
    searchOpen,
    setSearchOpen,
    routeFilter,
    setRouteFilter,
    kindFilter,
    setKindFilter,
    statusFilter,
    setStatusFilter,
    dateSheet,
    setDateSheet,
    routeSheet,
    setRouteSheet,
    kindSheet,
    setKindSheet,
    statusSheet,
    setStatusSheet,
    dayLabel: formatRelativeDay(day, i18n.language),
    routeChipLabel,
    kindChipLabel,
    statusChipLabel,
    anyFilterActive,
    clearFilters,
    upcoming,
    rest: visible.filter((trip) => trip.id !== upcoming?.id),
    driverOf,
    refreshing: isRefreshing,
    refresh: onRefresh,
  };
}
