import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { OwnerTripBookingsCard } from "@/components/owner/OwnerTripBookingsCard";
import { OwnerBookingsSkeleton } from "@/components/skeletons/OwnerSkeletons";
import { AppHeader } from "@/components/ui/AppHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field } from "@/components/ui/Field";
import { FilterChips } from "@/components/ui/FilterChips";
import { Screen } from "@/components/ui/Screen";
import { Segmented } from "@/components/ui/Segmented";
import { showToast } from "@/components/ui/Toast";
import type { Booking, Trip } from "@/lib/db/types";
import { useAcceptBooking, useBookings, useDeclineBooking } from "@/lib/queries/bookingsQueries";
import { useDrivers } from "@/lib/queries/driversQueries";
import { useTrips } from "@/lib/queries/tripsQueries";

type Tab = "new" | "confirmed" | "cancelled";

export default function OwnerBookingsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const [tab, setTab] = useState<Tab>("new");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const bookingsQuery = useBookings("owner");
  const tripsQuery = useTrips();
  const { data: bookings } = bookingsQuery;
  const { data: trips } = tripsQuery;
  const { data: drivers } = useDrivers();
  const accept = useAcceptBooking();
  const decline = useDeclineBooking();

  const findDriver = (driverId?: string) => drivers?.find((driver) => driver.id === driverId);

  const counts = useMemo(() => {
    const all = bookings ?? [];
    return {
      new: all.filter((booking) => booking.status === "new").length,
      confirmed: all.filter((booking) => booking.status === "confirmed").length,
      cancelled: all.filter((booking) => booking.status === "cancelled").length,
    };
  }, [bookings]);

  const TABS = [
    { label: t("owner.tabNew", { count: counts.new }), value: "new" as Tab },
    { label: `${t("owner.tabConfirmed")} (${counts.confirmed})`, value: "confirmed" as Tab },
    { label: `${t("owner.tabCancelled")} (${counts.cancelled})`, value: "cancelled" as Tab },
  ];

  const FILTERS = [
    { label: t("owner.bookingFilterAll"), value: "all" },
    { label: t("owner.filterSharedSeat"), value: "shared" },
    { label: t("owner.filterVipCar"), value: "vip" },
    { label: t("owner.filterUnpaid"), value: "unpaid" },
  ];

  const visible = useMemo(() => {
    const needle = search.trim().toLowerCase();
    const rows = (bookings ?? []).filter((booking) => {
      if (booking.status !== tab) return false;
      const trip = trips?.find((entry) => entry.id === booking.tripId);
      if (filter === "vip" && trip?.service !== "vip") return false;
      if (filter === "shared" && trip?.service !== "shared") return false;
      if (filter === "unpaid" && booking.paymentStatus !== "unpaid") return false;
      if (needle) {
        return (
          booking.passengerName.toLowerCase().includes(needle) ||
          booking.code.toLowerCase().includes(needle) ||
          booking.phone.toLowerCase().includes(needle)
        );
      }
      return true;
    });

    // Requests are ordered by arrival; settled bookings follow the departure
    // board, so the owner scans the next trips first.
    if (tab === "new") return rows;
    return rows.sort((a, b) => {
      const tripA = trips?.find((entry) => entry.id === a.tripId);
      const tripB = trips?.find((entry) => entry.id === b.tripId);
      return `${tripA?.date ?? ""}${tripA?.departTime ?? ""}`.localeCompare(
        `${tripB?.date ?? ""}${tripB?.departTime ?? ""}`,
      );
    });
  }, [bookings, tab, filter, search, trips]);

  // One card per departure: the trip on top, its passengers below.
  const groups = useMemo(() => {
    const map = new Map<string, { trip: Trip; bookings: Booking[] }>();
    for (const booking of visible) {
      const trip = trips?.find((entry) => entry.id === booking.tripId);
      if (!trip) continue;
      const entry = map.get(trip.id) ?? { trip, bookings: [] };
      entry.bookings.push(booking);
      map.set(trip.id, entry);
    }
    return [...map.values()].sort((a, b) =>
      `${a.trip.date}${a.trip.departTime}`.localeCompare(`${b.trip.date}${b.trip.departTime}`),
    );
  }, [visible, trips]);

  // Card load/revenue come from the whole trip, not the filtered slice.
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
        t("owner.bookingAcceptedSub", { code: booking.code }),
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
        t("owner.bookingDeclinedSub", { code: booking.code }),
      );
    } catch {
      showToast("error", t("owner.couldNotDecline"), t("owner.tryAgain"));
    }
  };

  const header = (
    <AppHeader
      title={t("owner.bookingsTitle")}
      subtitle={t("owner.bookingsSubtitle")}
      showBack={false}
    />
  );

  if (bookingsQuery.isLoading) {
    return (
      <Screen contentClassName="pb-8">
        {header}
        <OwnerBookingsSkeleton />
      </Screen>
    );
  }

  return (
    <Screen
      contentClassName="pb-8"
      refreshing={bookingsQuery.isRefetching || tripsQuery.isRefetching}
      onRefresh={() => {
        bookingsQuery.refetch();
        tripsQuery.refetch();
      }}
    >
      {header}

      <View className="px-4">
        <Field
          placeholder={t("owner.searchBooking")}
          value={search}
          onChangeText={setSearch}
          icon="search"
        />

        <View className="mt-3">
          <Segmented options={TABS} value={tab} onChange={setTab} />
        </View>

        <View className="mt-3">
          <FilterChips options={FILTERS} value={filter} onChange={setFilter} />
        </View>

        <View className="gap-3 mt-3">
          {visible.length === 0 ? (
            <EmptyState
              icon="inbox"
              title={tab === "new" ? t("owner.noPendingRequests") : t("owner.nothingHere")}
              message={t("owner.requestsEmptyBody")}
            />
          ) : (
            groups.map((group) => (
              <OwnerTripBookingsCard
                key={group.trip.id}
                trip={group.trip}
                driver={findDriver(group.trip.driverId)}
                bookings={group.bookings}
                {...tripMetrics(group.trip.id)}
                busy={accept.isPending || decline.isPending}
                onOpenBooking={(booking) =>
                  router.push({ pathname: "/owner/booking/[id]", params: { id: booking.id } })
                }
                onAccept={acceptBooking}
                onDecline={declineBooking}
              />
            ))
          )}
        </View>
      </View>
    </Screen>
  );
}
