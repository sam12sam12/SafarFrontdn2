import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { DriverHeroCard, DriverScheduleCard } from "@/components/driver/DriverTripCards";
import { DriverTripsEmpty, DriverTripsTabs } from "@/components/screensSections/DriverTripsSections/DriverTripsTabs";
import { DriverLoadError } from "@/components/screensSections/DriverTripsSections/DriverLoadError";
import { DriverTripsSkeleton } from "@/components/skeletons/DriverSkeletons";
import { AppHeader } from "@/components/ui/AppHeader";
import { HeaderIcon } from "@/components/ui/HeaderIcon";
import { RoleMenu } from "@/components/ui/RoleMenu";
import { Screen } from "@/components/ui/Screen";
import { ScreenList } from "@/components/ui/ScreenList";
import { useDriverTripsBoard } from "@/hooks/useDriverTripsBoard";
import { useRefreshQueries } from "@/hooks/useRefreshQueries";
import { refreshDriverBoard } from "@/utils/helpers/refreshers";
import type { Trip } from "@/lib/api/types";

export default function DriverTripsScreen() {
  const { t } = useTranslation();
  const board = useDriverTripsBoard();
  const { router, driver, isLoading, isError, refetch, unread, tab, nextTrip, visible } = board;

  const header = (
    <AppHeader
      title={t("driver.nav.trips")}
      showBack={false}
      right={
        <View className="flex-row items-center gap-1.5">
          <RoleMenu />
          <HeaderIcon
            icon="notifications-none"
            accessibilityLabel={t("notifications.title")}
            badge={unread > 0}
            onPress={() => router.push("/driver/notifications")}
          />
        </View>
      }
    />
  );

  const { isRefreshing, onRefresh } = useRefreshQueries(refreshDriverBoard());

  if (isLoading || !driver) {
    return (
      <Screen contentClassName="pb-8" header={header}>
        <DriverTripsSkeleton />
      </Screen>
    );
  }

  if (isError) {
    return (
      <Screen contentClassName="pb-8" header={header}>
        <DriverLoadError
          title={t("driver.errors.tripsTitle")}
          body={t("driver.errors.tripsBody")}
          onRetry={refetch}
        />
      </Screen>
    );
  }

  return (
    <ScreenList<Trip>
      scrollKey={tab}
      header={
        <>
          {header}
          <View className="pl-4 pb-2 pt-2">
            <DriverTripsTabs board={board} />
          </View>
        </>
      }
      data={visible}
      keyExtractor={(trip) => trip.id}
      itemGap={12}
      contentContainerClassName="px-4 pb-28"
      listHeader={
        /* Next departure — leads the trip cards, under the pinned tabs */
        tab === "upcoming" && nextTrip ? (
          <View className="mb-3">
            <DriverHeroCard
              trip={nextTrip}
              driver={driver}
              onPress={() => board.openTrip(nextTrip)}
            />
          </View>
        ) : null
      }
      empty={<DriverTripsEmpty />}
      renderItem={({ item }) => (
        <DriverScheduleCard trip={item} driver={driver} onPress={() => board.openTrip(item)} />
      )}
      refreshing={isRefreshing}
      onRefresh={onRefresh}
    />
  );
}
