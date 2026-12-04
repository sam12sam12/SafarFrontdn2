import { View } from "react-native";

import { OwnerBookingFilters } from "@/components/owner/OwnerBookingFilters";
import { OwnerBookingsList } from "@/components/screensSections/OwnerBookingsSections/OwnerBookingsList";
import { OwnerBookingsSkeleton } from "@/components/skeletons/OwnerSkeletons";
import { AppHeader } from "@/components/ui/AppHeader";
import { Field } from "@/components/ui/Field";
import { Screen } from "@/components/ui/Screen";
import { useOwnerBookingsBoard } from "@/hooks/useOwnerBookingsBoard";

export default function OwnerBookingsScreen() {
  const board = useOwnerBookingsBoard();
  const { t, status, kind, search, counts } = board;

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
    <Screen
      contentClassName="pb-8"
      header={header}
      refreshing={board.bookingsQuery.isRefetching || board.tripsQuery.isRefetching}
      onRefresh={() => {
        board.bookingsQuery.refetch();
        board.tripsQuery.refetch();
      }}
    >
      <View className="px-4">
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

        <OwnerBookingsList board={board} />
      </View>
    </Screen>
  );
}
