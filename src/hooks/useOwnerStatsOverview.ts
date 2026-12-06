import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { DEMO_TODAY } from "@/lib/dates";
import { useRefreshQueries } from "@/hooks/useRefreshQueries";
import { useBookingsQuery } from "@/lib/queries/bookingsQueries";
import { useDriversQuery } from "@/lib/queries/driversQueries";
import { useOwnerStatsQuery, type StatsRange } from "@/lib/queries/statsQueries";
import { useTripsQuery } from "@/lib/queries/tripsQueries";
import { refreshOwnerStats } from "@/utils/helpers/refreshers";

/**
 * The stats tab reports on three things at once: the period's revenue, today's
 * board, and the fleet. Each block below is derived from the same queries the
 * other owner tabs use, so the numbers always agree.
 */
export function useOwnerStatsOverview() {
  const { t } = useTranslation();
  const [range, setRange] = useState<StatsRange>("month");

  const statsQuery = useOwnerStatsQuery(range);
  const driversQuery = useDriversQuery();
  const tripsQuery = useTripsQuery();
  const bookingsQuery = useBookingsQuery("owner");
  const { isRefreshing, onRefresh } = useRefreshQueries(refreshOwnerStats(range));

  const { data: stats } = statsQuery;
  const drivers = driversQuery.data;
  const bookings = bookingsQuery.data;

  	const booked = stats?.booked ?? stats?.revenue ?? 0;
	const collected = stats?.collected ?? 0;
	const pendingAmount = stats?.pendingAmount ?? 0;
	const pendingBookings = stats?.pendingBookings ?? 0;
	const driverShare = stats?.driverShare ?? stats?.driverPay ?? 0;
	const payoutsPaid = stats?.payoutsPaid ?? 0;
	const driverBalance = stats?.driverBalance ?? driverShare - payoutsPaid;
	const net = collected - driverShare;
	const netMarginPct = collected > 0 ? Math.round((net / collected) * 100) : 0;

  const seatsSold = stats?.seatsSold ?? 0;
  const seatsCapacity = stats?.seatsCapacity ?? 0;
  const seatFillPct = seatsCapacity > 0 ? Math.round((seatsSold / seatsCapacity) * 100) : 0;

  const weekly = stats?.weekly ?? [];
  const weeklyTotal = weekly.reduce((total, point) => total + point.value, 0);
  const bestDay = weekly.reduce(
    (best, point) => (point.value > best.value ? point : best),
    weekly[0] ?? { label: "", date: "", value: 0 },
  );

  // Today's board — what the Trips tab used to headline.
  const today = useMemo(() => {
    const rows = (tripsQuery.data ?? []).filter(
      (trip) => trip.date === DEMO_TODAY && trip.status !== "draft",
    );
    return {
      trips: rows.length,
      seatsSold: rows.reduce((sum, trip) => sum + trip.seatsBooked, 0),
      seatsCapacity: rows.reduce((sum, trip) => sum + trip.seatsTotal, 0),
      onRoad: rows.filter((trip) => trip.status === "on-road").length,
    };
  }, [tripsQuery.data]);

  // Requests and cash — what the Bookings tab used to headline.
  const money = useMemo(() => {
    const all = bookings ?? [];
    const pending = all.filter((booking) => booking.status === "new");
    		const accepted = all.filter(
			(booking) => booking.status === "confirmed" || booking.status === "completed",
		);
		return {
			pending: pending.length,
			pendingAmount: pending.reduce((sum, booking) => sum + booking.amount, 0),
			confirmed: accepted.length,
			toCollect: accepted
				.filter(
					(booking) => booking.paymentStatus === "unpaid" && !booking.paymentCollectedAt,
				)
				.reduce((sum, booking) => sum + booking.amount, 0),
		};
  }, [bookings]);

  // Fleet readiness — what the Drivers tab used to headline.
  const fleet = useMemo(() => {
    const all = drivers ?? [];
    return {
      total: all.length,
      onRoad: all.filter((driver) => driver.status === "on-road").length,
      tripToday: all.filter((driver) => driver.status === "trip-today").length,
      free: all.filter((driver) => driver.status === "free").length,
    };
  }, [drivers]);

  const refreshing = isRefreshing;
  const refresh = onRefresh;

  return {
    t,
    range,
    setRange,
    		statsQuery,
		stats,
		drivers,
		booked,
		collected,
		pendingAmount,
		pendingBookings,
		driverShare,
		payoutsPaid,
		driverBalance,
		revenue: booked,
		driverPay: driverShare,
		net,
    netMarginPct,
    seatsSold,
    seatsCapacity,
    seatFillPct,
    weekly,
    weeklyTotal,
    bestDay,
    today,
    money,
    fleet,
    refreshing,
    refresh,
  };
}
