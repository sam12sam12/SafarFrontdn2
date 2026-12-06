import { useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import type {
  KindFilter,
  RouteFilter,
  StatusFilter,
} from "@/components/owner/OwnerTripFilterSheets";
import { type WhenValue, timeValueToMinutes } from "@/components/ui/WhenFilterSheet";
import type { SortValue } from "@/hooks/usePassengerSearch";
import { useRefreshQueries } from "@/hooks/useRefreshQueries";
import { useBookingsQuery } from "@/lib/queries/bookingsQueries";
import { useDriversQuery } from "@/lib/queries/driversQueries";
import { useUnreadCountQuery } from "@/lib/queries/notificationsQueries";
import { useTripsQuery } from "@/lib/queries/tripsQueries";
import { DEMO_TODAY, formatRelativeDay } from "@/lib/dates";
import { to24Hour } from "@/lib/format";
import { refreshOwnerTripsBoard } from "@/utils/helpers/refreshers";

const STATUS_LABEL_KEY: Record<Exclude<StatusFilter, "all">, string> = {
  "on-road": "owner.filterOnRoad",
  boarding: "owner.filterBoarding",
  scheduled: "owner.filterScheduled",
  full: "owner.filterFull",
  "needs-driver": "owner.filterNeedsDriver",
};

/** The board opens on today; "Any day" is still one tap away in the sheet. */
const DEFAULT_WHEN: WhenValue = { date: DEMO_TODAY, time: null };

function tripDepartMinutes(time: string, period: string) {
  const [h, m] = to24Hour(time, period).split(":").map(Number);
  return h * 60 + m;
}

/**
 * The owner's departure board — the passenger home's filters (direction,
 * service class, minimum seats, date & time, sort) plus the desk-only status
 * filter, the next departure to highlight, and everything below it.
 */
export function useOwnerTripsBoard() {
  const { t, i18n } = useTranslation();
  const { status: statusParam } = useLocalSearchParams<{ status?: string }>();

  const [routeFilter, setRouteFilter] = useState<RouteFilter>("all");
  const [kindFilter, setKindFilter] = useState<KindFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(
    statusParam === "needs-driver" ? "needs-driver" : "all",
  );
  const [seats, setSeats] = useState<number | null>(null);
  const [when, setWhen] = useState<WhenValue>(DEFAULT_WHEN);
  const [sort, setSort] = useState<SortValue>("earliest");

  const [routeSheet, setRouteSheet] = useState(false);
  const [kindSheet, setKindSheet] = useState(false);
  const [statusSheet, setStatusSheet] = useState(false);
  const [seatsSheet, setSeatsSheet] = useState(false);
  const [whenSheet, setWhenSheet] = useState(false);
  const [sortSheet, setSortSheet] = useState(false);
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

  const visible = useMemo(() => {
    const needle = search.trim().toLowerCase();
    const afterMinutes = timeValueToMinutes(when.time);
    const items = (trips ?? []).filter((trip) => {
      if (trip.status === "completed") return false;
      if (when.date && trip.date !== when.date) return false;
      if (
        afterMinutes !== null &&
        tripDepartMinutes(trip.departTime, trip.departPeriod) < afterMinutes
      )
        return false;
      if (routeFilter === "to-kabul" && !(trip.from === "Kandahar" && trip.to === "Kabul"))
        return false;
      if (routeFilter === "to-kandahar" && !(trip.from === "Kabul" && trip.to === "Kandahar"))
        return false;
      if (kindFilter !== "all" && trip.service !== kindFilter) return false;
      if (statusFilter !== "all" && trip.status !== statusFilter) return false;
      if (seats !== null && Math.max(trip.seatsTotal - trip.seatsBooked, 0) < seats) return false;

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

    return [...items].sort((a, b) => {
      if (sort === "price") return a.price - b.price;
      const aKey = `${a.date}${to24Hour(a.departTime, a.departPeriod)}`;
      const bKey = `${b.date}${to24Hour(b.departTime, b.departPeriod)}`;
      return aKey.localeCompare(bKey) || a.code.localeCompare(b.code);
    });
  }, [trips, drivers, search, when, routeFilter, kindFilter, statusFilter, seats, sort]);

  // The departure leaving next, highlighted above the board — the on-road car
  // is already gone, so the soonest pending departure is the one to show.
  const upcoming = useMemo(
    () => visible.find((trip) => trip.status !== "on-road") ?? visible[0],
    [visible],
  );

  const routeLabel =
    routeFilter === "all"
      ? t("home.routeTitle")
      : routeFilter === "to-kabul"
        ? `${t("common.kandahar")} → ${t("common.kabul")}`
        : `${t("common.kabul")} → ${t("common.kandahar")}`;

  const serviceLabel =
    kindFilter === "all"
      ? t("home.serviceTitle")
      : kindFilter === "vip"
        ? "VIP"
        : t("home.shared");

  const seatsLabel =
    seats === null
      ? t("home.anySeats")
      : `${seats} ${seats === 1 ? t("common.seat") : t("common.seats")}`;

  const timeText = when.time ? `${when.time.time} ${when.time.period}` : null;
  const whenLabel = !when.date && !timeText
    ? t("home.whenTitle")
    : when.date && timeText
      ? `${formatRelativeDay(when.date, i18n.language)} · ${timeText}`
      : when.date
        ? formatRelativeDay(when.date, i18n.language)
        : t("home.afterTime", { time: timeText });

  const sortLabel = sort === "price" ? t("search.lowestPrice") : t("search.earliest");

  const statusChipLabel =
    statusFilter === "all" ? t("owner.filterStatus") : t(STATUS_LABEL_KEY[statusFilter]);

  const anyFilterActive =
    routeFilter !== "all" ||
    kindFilter !== "all" ||
    statusFilter !== "all" ||
    seats !== null ||
    when.date !== DEFAULT_WHEN.date ||
    when.time !== null ||
    sort !== "earliest";

  const clearFilters = () => {
    setRouteFilter("all");
    setKindFilter("all");
    setStatusFilter("all");
    setSeats(null);
    setWhen(DEFAULT_WHEN);
    setSort("earliest");
  };

  const driverOf = (driverId?: string) => drivers?.find((driver) => driver.id === driverId);

  return {
    t,
    i18n,
    tripsQuery,
    driversQuery,
    unread,
    tripCount: visible.length,
    bookingsQuery,
    pendingCount: pending.length,
    pendingAmount,
    cashDue,
    needsDriverCount,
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
    seats,
    setSeats,
    when,
    setWhen,
    sort,
    setSort,
    routeSheet,
    setRouteSheet,
    kindSheet,
    setKindSheet,
    statusSheet,
    setStatusSheet,
    seatsSheet,
    setSeatsSheet,
    whenSheet,
    setWhenSheet,
    sortSheet,
    setSortSheet,
    routeLabel,
    serviceLabel,
    seatsLabel,
    whenLabel,
    sortLabel,
    statusChipLabel,
    whenActive: when.date !== DEFAULT_WHEN.date || when.time !== null,
    anyFilterActive,
    clearFilters,
    upcoming,
    rest: visible.filter((trip) => trip.id !== upcoming?.id),
    driverOf,
    refreshing: isRefreshing,
    refresh: onRefresh,
  };
}
