import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { GradientHero, HeroTile } from "@/components/owner/GradientHero";
import { OwnerBookingCard } from "@/components/owner/OwnerBookingCard";
import { OwnerBookingsSkeleton } from "@/components/skeletons/OwnerSkeletons";
import { AppHeader } from "@/components/ui/AppHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field } from "@/components/ui/Field";
import { FilterChips } from "@/components/ui/FilterChips";
import { Screen } from "@/components/ui/Screen";
import { Segmented } from "@/components/ui/Segmented";
import { showToast } from "@/components/ui/Toast";
import {
  useAcceptBooking,
  useBookings,
  useDeclineBooking,
} from "@/lib/queries/bookingsQueries";
import { useTrips } from "@/lib/queries/tripsQueries";
import { formatNumber } from "@/lib/format";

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
  const accept = useAcceptBooking();
  const decline = useDeclineBooking();

  const findTrip = (tripId: string) => trips?.find((trip) => trip.id === tripId);

  const counts = useMemo(() => {
    const all = bookings ?? [];
    return {
      new: all.filter((booking) => booking.status === "new").length,
      confirmed: all.filter((booking) => booking.status === "confirmed").length,
      cancelled: all.filter((booking) => booking.status === "cancelled").length,
    };
  }, [bookings]);

  const requests = (bookings ?? []).filter((booking) => booking.status === "new");
  const unpaid = requests.filter((booking) => booking.paymentStatus === "unpaid");
  const unpaidTotal = unpaid.reduce((sum, booking) => sum + booking.amount, 0);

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
    return (bookings ?? []).filter((booking) => {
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
  }, [bookings, tab, filter, search, trips]);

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

        {/* Overview — what needs the owner's attention */}
        <GradientHero
          className="mt-3"
          icon="inbox"
          eyebrow={t("owner.newNeedsYou")}
          amount={requests.length}
          subline={t("owner.acceptOrDecline")}
        >
          <View className="flex-row gap-2 mt-4">
            <HeroTile
              label={t("owner.toCollectAgency")}
              value={`${formatNumber(unpaidTotal)} ${t("common.afn")}`}
            />
            <HeroTile label={t("owner.tabConfirmed")} value={counts.confirmed} />
          </View>
        </GradientHero>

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
            visible.map((booking) => (
              <OwnerBookingCard
                key={booking.id}
                booking={booking}
                trip={findTrip(booking.tripId)}
                busy={accept.isPending || decline.isPending}
                onOpen={() =>
                  router.push({ pathname: "/owner/booking/[id]", params: { id: booking.id } })
                }
                onCall={() =>
                  showToast("info", t("owner.calling"), `${booking.passengerName} · ${booking.phone}`)
                }
                onAccept={async () => {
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
                }}
                onDecline={async () => {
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
                }}
              />
            ))
          )}
        </View>
      </View>
    </Screen>
  );
}
