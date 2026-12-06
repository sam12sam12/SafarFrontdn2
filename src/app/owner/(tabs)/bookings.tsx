import { View } from "react-native";

import { OwnerBookingFilters } from "@/components/owner/OwnerBookingFilters";
import { OwnerSettingsButton } from "@/components/owner/OwnerSettingsButton";
import { OwnerTripBookingsCard } from "@/components/owner/OwnerTripBookingsCard";
import { OwnerBookingsSkeleton } from "@/components/skeletons/OwnerSkeletons";
import { AppHeader } from "@/components/ui/AppHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field } from "@/components/ui/Field";
import { Screen } from "@/components/ui/Screen";
import { ScreenList } from "@/components/ui/ScreenList";
import { useOwnerBookingsBoard } from "@/hooks/useOwnerBookingsBoard";

export default function OwnerBookingsScreen() {
  const board = useOwnerBookingsBoard();
  const { t, status, kind, search, counts, groups } = board;

  const header = (
    <View>
      <AppHeader
        title={t("owner.bookingsTitle")}
        subtitle={t("owner.bookingsSubtitle")}
        showBack={false}
        right={<OwnerSettingsButton />}
      />
      <View className="px-4 pt-1">
        <Field
          placeholder={t("owner.searchBooking")}
          value={search}
          onChangeText={board.setSearch}
          icon="search"
        />
        <View className="mt-3">
          <OwnerBookingFilters
            status={status}
            kind={kind}
            counts={counts}
            onStatusChange={board.setStatus}
            onKindChange={board.setKind}
            onClear={() => {
              board.setStatus("all");
              board.setKind("all");
            }}
          />
        </View>
      </View>
    </View>
  );

  // Cards are grouped by departure, so a loaded bookings page with the trips
  // query still in flight would render an empty board with no skeleton.
  if (board.bookingsQuery.isError || board.tripsQuery.isError) {
    return (
      <Screen contentClassName="pb-8" header={header}>
        <EmptyState
          icon="cloud-off"
          title={t("common.loadFailedTitle")}
          description={t("common.loadFailedBody")}
          actionLabel={t("common.retry")}
          onAction={() => {
            board.bookingsQuery.refetch();
            board.tripsQuery.refetch();
          }}
        />
      </Screen>
    );
  }

  if (board.bookingsQuery.isLoading || board.tripsQuery.isLoading) {
    return (
      <Screen contentClassName="pb-8" header={header}>
        <OwnerBookingsSkeleton />
      </Screen>
    );
  }

  return (
    <ScreenList<(typeof groups)[number]>
      scrollKey={JSON.stringify({ status, kind, search })}
      header={header}
      data={groups}
      keyExtractor={(group) => group.trip.id}
      itemGap={12}
      contentContainerClassName="px-4 pb-8 pt-3"
      empty={
        <EmptyState
          icon={status === "new" ? "inbox" : "confirmation-number"}
          title={status === "new" ? t("owner.noPendingRequests") : t("owner.nothingHere")}
          description={
            !board.hasFilters ? t("owner.requestsEmptyBody") : t("owner.bookingsEmptyFilterBody")
          }
          actionLabel={board.hasFilters ? t("common.clearAll") : undefined}
          onAction={board.hasFilters ? board.clearFilters : undefined}
          position="top"
        />
      }
      renderItem={({ item }) => (
        <OwnerTripBookingsCard
          trip={item.trip}
          driver={board.findDriver(item.trip.driverId) ?? item.trip.driver}
          bookings={item.bookings}
          {...board.tripMetrics(item.trip.id)}
          busy={board.busy}
          onOpenBooking={board.openBooking}
          onAccept={board.acceptBooking}
          onDecline={board.declineBooking}
        />
      )}
      refreshing={board.refreshing}
      onRefresh={board.refresh}
    />
  );
}
