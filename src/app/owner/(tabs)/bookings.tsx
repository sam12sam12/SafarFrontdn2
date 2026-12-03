import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { OwnerBookingFilters } from "@/components/owner/OwnerBookingFilters";
import { OwnerTripBookingsCard } from "@/components/owner/OwnerTripBookingsCard";
import { OwnerBookingsSkeleton } from "@/components/skeletons/OwnerSkeletons";
import { AppHeader } from "@/components/ui/AppHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field } from "@/components/ui/Field";
import LazyMountView from "@/components/ui/LazyMountView";
import { Screen } from "@/components/ui/Screen";
import { showToast } from "@/components/ui/Toast";
import {
  bookingStatusCounts,
  ownerBookingGroups,
  type BookingKindFilter,
  type BookingStatusFilter,
} from "@/lib/bookingFilters";
import type { Booking } from "@/lib/api/types";
import { useAcceptBooking, useBookings, useDeclineBooking } from "@/lib/queries/bookingsQueries";
import { useDrivers } from "@/lib/queries/driversQueries";
import { useTrips } from "@/lib/queries/tripsQueries";

export default function OwnerBookingsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const [status, setStatus] = useState<BookingStatusFilter>("all");
  const [kind, setKind] = useState<BookingKindFilter>("all");
  const [search, setSearch] = useState("");

  const bookingsQuery = useBookings("owner");
  const tripsQuery = useTrips();
  const { data: bookings } = bookingsQuery;
  const { data: trips } = tripsQuery;
  const { data: drivers } = useDrivers();
  const accept = useAcceptBooking();
  const decline = useDeclineBooking();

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

  const header = (
    <AppHeader
      title={t("owner.bookingsTitle")}
      subtitle={t("owner.bookingsSubtitle")}
      showBack={false}
    />
  );

  if (bookingsQuery.isLoading) {
    return (
      <Screen contentClassName="pb-8" header={header}>
        <OwnerBookingsSkeleton />
      </Screen>
    );
  }

  return (
    <Screen
      contentClassName="pb-8"
      header={header}
      refreshing={bookingsQuery.isRefetching || tripsQuery.isRefetching}
      onRefresh={() => {
        bookingsQuery.refetch();
        tripsQuery.refetch();
      }}
    >
      <View className="px-4">
        <Field
          placeholder={t("owner.searchBooking")}
          value={search}
          onChangeText={setSearch}
          icon="search"
        />

        <View className="mt-3">
          <OwnerBookingFilters
            status={status}
            kind={kind}
            counts={counts}
            onStatusChange={setStatus}
            onKindChange={setKind}
            onClear={() => {
              setStatus("all");
              setKind("all");
            }}
          />
        </View>

        <LazyMountView className="gap-3 mt-3">
          {groups.length === 0 ? (
            <EmptyState
              icon={status === "new" ? "inbox" : "confirmation-number"}
              title={status === "new" ? t("owner.noPendingRequests") : t("owner.nothingHere")}
              description={
                status === "all" && kind === "all" && !search
                  ? t("owner.requestsEmptyBody")
                  : t("owner.bookingsEmptyFilterBody")
              }
              actionLabel={
                status !== "all" || kind !== "all" || search ? t("common.clearAll") : undefined
              }
              onAction={
                status !== "all" || kind !== "all" || search
                  ? () => {
                      setStatus("all");
                      setKind("all");
                      setSearch("");
                    }
                  : undefined
              }
              position="top"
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
        </LazyMountView>
      </View>
    </Screen>
  );
}
