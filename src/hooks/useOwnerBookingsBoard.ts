import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { showToast } from "@/components/ui/Toast";
import { useRefreshQueries } from "@/hooks/useRefreshQueries";
import type { Booking } from "@/lib/api/types";
import {
  bookingStatusCounts,
  ownerBookingGroups,
  type BookingKindFilter,
  type BookingStatusFilter,
} from "@/lib/bookingFilters";
import {
  useAcceptBookingMutation,
  useBookingsQuery,
  useDeclineBookingMutation,
} from "@/lib/queries/bookingsQueries";
import { useDriversQuery } from "@/lib/queries/driversQueries";
import { useTripsQuery } from "@/lib/queries/tripsQueries";
import { refreshOwnerBookingsBoard } from "@/utils/helpers/refreshers";

export function useOwnerBookingsBoard() {
  const router = useRouter();
  const { t } = useTranslation();
  const [status, setStatus] = useState<BookingStatusFilter>("all");
  const [kind, setKind] = useState<BookingKindFilter>("all");
  const [search, setSearch] = useState("");

  const bookingsQuery = useBookingsQuery("owner");
  const tripsQuery = useTripsQuery();
  const { data: bookings } = bookingsQuery;
  const { data: trips } = tripsQuery;
  const { data: drivers } = useDriversQuery();
  const { isRefreshing, onRefresh } = useRefreshQueries(refreshOwnerBookingsBoard());
  const accept = useAcceptBookingMutation();
  const decline = useDeclineBookingMutation();

  const findDriver = (driverId?: string) => drivers?.find((driver) => driver.id === driverId);

  const counts = useMemo(() => bookingStatusCounts(bookings ?? []), [bookings]);

  const groups = useMemo(
    () => ownerBookingGroups(bookings ?? [], trips ?? [], { status, kind, search }),
    [bookings, trips, status, kind, search],
  );

  // A card's seats and revenue come from the whole departure, never from the
  // filtered slice — filtering should not change what the trip has sold.
  const tripMetrics = (tripId: string) => {
    const all = (bookings ?? []).filter(
      (booking) => booking.tripId === tripId && booking.status !== "cancelled",
    );
    return {
      bookedSeats: new Set(all.flatMap((booking) => booking.seats)).size,
      tripRevenue: all.reduce((sum, booking) => sum + booking.amount, 0),
    };
  };

  const acceptBooking = async (booking: Booking) => {
    try {
      await accept.mutateAsync(booking.id);
      showToast(
        "success",
        t("owner.bookingAccepted"),
        t("owner.bookingAcceptedSub", { code: booking.code, name: booking.passengerName }),
      );
    } catch {
      showToast("error", t("owner.couldNotAccept"), t("owner.tryAgain"));
    }
  };

  const declineBooking = async (booking: Booking) => {
    try {
      await decline.mutateAsync(booking.id);
      showToast(
        "warning",
        t("owner.bookingDeclined"),
        t("owner.bookingDeclinedSub", { code: booking.code, name: booking.passengerName }),
      );
    } catch {
      showToast("error", t("owner.couldNotDecline"), t("owner.tryAgain"));
    }
  };

  const clearFilters = () => {
    setStatus("all");
    setKind("all");
    setSearch("");
  };

  return {
    t,
    router,
    status,
    setStatus,
    kind,
    setKind,
    search,
    setSearch,
    bookingsQuery,
    tripsQuery,
    counts,
    groups,
    findDriver,
    tripMetrics,
    acceptBooking,
    declineBooking,
    busy: accept.isPending || decline.isPending,
    refreshing: isRefreshing,
    refresh: onRefresh,
    hasFilters: status !== "all" || kind !== "all" || Boolean(search),
    clearFilters,
    openBooking: (booking: Booking) =>
      router.push({ pathname: "/owner/booking/[id]", params: { id: booking.id } }),
  };
}

export type OwnerBookingsBoard = ReturnType<typeof useOwnerBookingsBoard>;
