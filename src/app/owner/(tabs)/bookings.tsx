import { View } from "react-native";

import { OwnerTripBookingsCard } from "@/components/owner/OwnerTripBookingsCard";
import { OwnerBookingFilters } from "@/components/owner/OwnerBookingFilters";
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
    <AppHeader
      title={t("owner.bookingsTitle")}
      subtitle={t("owner.bookingsSubtitle")}
      showBack={false}
    />
  );

  // Cards are grouped by departure, so a loaded bookings page with the trips
  // query still in flight would render an empty board with no skeleton.
  if (board.bookingsQuery.isLoading || board.tripsQuery.isLoading) {
    return (
      <Screen contentClassName="pb-8" header={header}>
        <OwnerBookingsSkeleton />
      </Screen>
    );
  }

  return (
    <ScreenList<(typeof groups)[number]>
      header={header}
      data={groups}
      keyExtractor={(group) => group.trip.id}
      itemGap={12}
      contentContainerClassName="px-4 pb-8"
      listHeader={
        <View>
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
      }
      empty={
        <View className="mt-3">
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
        </View>
      }
      renderItem={({ item }) => (
        <OwnerTripBookingsCard
          trip={item.trip}
          driver={board.findDriver(item.trip.driverId)}
          bookings={item.bookings}
          {...board.tripMetrics(item.trip.id)}
          busy={board.busy}
          onOpenBooking={board.openBooking}
          onAccept={board.acceptBooking}
          onDecline={board.declineBooking}
        />
      )}
      refreshing={board.bookingsQuery.isRefetching || board.tripsQuery.isRefetching}
      onRefresh={() => {
        board.bookingsQuery.refetch();
        board.tripsQuery.refetch();
      }}
    />
  );
}
