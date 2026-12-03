import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { DriverHeroCard, DriverScheduleCard } from "@/components/driver/DriverTripCards";
import { DriverTripsEmpty, DriverTripsTabs } from "@/components/screensSections/DriverTripsSections/DriverTripsTabs";
import { DriverTripsSkeleton } from "@/components/skeletons/DriverSkeletons";
import { AppHeader } from "@/components/ui/AppHeader";
import { HeaderIcon } from "@/components/ui/HeaderIcon";
import { LazyMountView } from "@/components/ui/LazyMountView";
import { Screen } from "@/components/ui/Screen";
import { useDriverTripsBoard } from "@/hooks/useDriverTripsBoard";

export default function DriverTripsScreen() {
  const { t } = useTranslation();
  const board = useDriverTripsBoard();
  const { router, driverQuery, tripsQuery, driver, isLoading, unread, tab, nextTrip, visible } =
    board;

  const header = (
    <AppHeader
      title={t("driver.nav.trips")}
      showBack={false}
      right={
        <HeaderIcon
          icon="notifications-none"
          accessibilityLabel={t("notifications.title")}
          badge={unread > 0}
          onPress={() => router.push("/driver/notifications")}
        />
      }
    />
  );

  return (
    <Screen
      contentClassName="pb-8"
      header={header}
      refreshing={tripsQuery.isRefetching || driverQuery.isRefetching}
      onRefresh={() => {
        tripsQuery.refetch();
        driverQuery.refetch();
      }}
    >
      {isLoading || !driver ? (
        <DriverTripsSkeleton />
      ) : (
        <View className="px-4">
          <DriverTripsTabs board={board} />

          {/* Next departure — leads the trip cards, not the tabs */}
          {tab === "upcoming" && nextTrip ? (
            <View className="mt-3">
              <DriverHeroCard
                trip={nextTrip}
                driver={driver}
                onPress={() => board.openTrip(nextTrip)}
              />
            </View>
          ) : null}

          {/* the schedule list is the heavy part — the tabs and the next
           * departure card above stay mounted so the tab answers instantly */}
          <LazyMountView
            className="gap-3 mt-3"
            placeholder={
              <View className="gap-3">
                <DriverTripsSkeleton />
              </View>
            }
          >
            {visible.length === 0 ? (
              <DriverTripsEmpty />
            ) : (
              visible.map((trip) => (
                <DriverScheduleCard
                  key={trip.id}
                  trip={trip}
                  driver={driver}
                  onPress={() => board.openTrip(trip)}
                />
              ))
            )}
          </LazyMountView>
        </View>
      )}
    </Screen>
  );
}
