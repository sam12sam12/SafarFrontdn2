import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { OwnerTripCard } from "@/components/owner/OwnerTripCard";
import {
  OwnerTripsEmptyCard,
  OwnerTripsFiltersHeader,
  OwnerTripsListHeader,
} from "@/components/screensSections/OwnerTripsSections/OwnerTripsListChrome";
import { OwnerTripsHeader } from "@/components/screensSections/OwnerTripsSections/OwnerTripsHeader";
import { OwnerTripsSheets } from "@/components/screensSections/OwnerTripsSections/OwnerTripsSheets";
import { OwnerTripsSkeleton } from "@/components/skeletons/OwnerSkeletons";
import { AppButton } from "@/components/ui/AppButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen } from "@/components/ui/Screen";
import { ScreenList } from "@/components/ui/ScreenList";
import { Skeleton } from "@/components/ui/Skeleton";
import { useOwnerTripsBoard } from "@/hooks/useOwnerTripsBoard";
import type { Trip } from "@/lib/api/types";

export default function OwnerTripsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const board = useOwnerTripsBoard();

  const footer = (
    <View className="items-end px-4 py-3">
      <AppButton
        label={t("owner.scheduleTripCta")}
        onPress={() => router.push("/owner/schedule")}
        pill
        icon="add"
        iconPosition="left"
      />
    </View>
  );

  if (board.tripsQuery.isError) {
    return (
      <Screen
        contentClassName="pb-8"
        header={
          <>
            <OwnerTripsHeader board={board} />
            <OwnerTripsFiltersHeader board={board} />
          </>
        }
      >
        <EmptyState
          icon="cloud-off"
          title={t("common.loadFailedTitle")}
          description={t("common.loadFailedBody")}
          actionLabel={t("common.retry")}
          onAction={() => board.tripsQuery.refetch()}
        />
      </Screen>
    );
  }

  if (board.tripsQuery.isLoading) {
    return (
      <Screen
        contentClassName="pb-8"
        header={
          <>
            <OwnerTripsHeader board={board} />
            <OwnerTripsFiltersHeader board={board} />
          </>
        }
        floatingFooter
        footer={footer}
      >
        <View className="px-4">
          <Skeleton className="h-37.5 w-full rounded-[18px] mt-3" />
          <View className="mt-6">
            <OwnerTripsSkeleton />
          </View>
        </View>
      </Screen>
    );
  }

  return (
    <>
      <ScreenList<Trip>
        scrollKey={JSON.stringify({
          route: board.routeFilter,
          service: board.kindFilter,
          status: board.statusFilter,
          seats: board.seats,
          when: board.when,
          sort: board.sort,
          search: board.search,
        })}
        header={
          <>
            <OwnerTripsHeader board={board} />
            <OwnerTripsFiltersHeader board={board} />
          </>
        }
        floatingFooter
        footer={footer}
        data={board.rest}
        keyExtractor={(trip) => trip.id}
        itemGap={12}
        contentContainerClassName="px-4 pb-28"
        listHeader={<OwnerTripsListHeader board={board} />}
        empty={<OwnerTripsEmptyCard board={board} />}
        renderItem={({ item }) => (
          <OwnerTripCard
            trip={item}
            driver={board.driverOf(item.driverId)}
            onPress={() => router.push({ pathname: "/owner/trip/[id]", params: { id: item.id } })}
          />
        )}
        refreshing={board.refreshing}
        onRefresh={board.refresh}
      />

      <OwnerTripsSheets board={board} />
    </>
  );
}
