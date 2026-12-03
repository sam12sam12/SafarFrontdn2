import { View } from "react-native";

import { NextTripCard } from "@/components/passenger/NextTripCard";
import {
  CancelledBookingsSection,
  CompletedBookingsSection,
} from "@/components/screensSections/PassengerBookingsSections/PassengerBookingsLists";
import { BookingsSkeleton } from "@/components/skeletons/PassengerSkeletons";
import { AppButton } from "@/components/ui/AppButton";
import { AppHeader } from "@/components/ui/AppHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen } from "@/components/ui/Screen";
import { Segmented } from "@/components/ui/Segmented";
import { usePassengerBookings } from "@/hooks/usePassengerBookings";

export default function PassengerBookingsScreen() {
  const screen = usePassengerBookings();
  const { t, router, tab, setTab, tabs, bookingsQuery, refreshing, refresh } = screen;

  return (
    <Screen refreshing={refreshing} onRefresh={refresh} contentClassName="pb-8">
      <AppHeader title={t("bookings.title")} showBack={false} />

      {bookingsQuery.isLoading ? (
        <View className="mt-2">
          <BookingsSkeleton />
        </View>
      ) : (
        <View className="px-4 gap-3">
          <View className="mt-1">
            <Segmented options={tabs} value={tab} onChange={setTab} compact />
          </View>

          {/* the highlighted next trip sits below the tabs */}
          {screen.nextTab && screen.next && screen.nextTrip ? (
            <NextTripCard
              booking={screen.next}
              trip={screen.nextTrip}
              driver={screen.nextDriver}
              onPress={() =>
                router.push({
                  pathname: "/passenger/trip/[id]",
                  params: { id: screen.nextTrip!.id },
                })
              }
            />
          ) : null}

          {screen.nextTab && !screen.next ? (
            <EmptyState
              icon="confirmation-number"
              title={t("bookings.emptyTitle")}
              description={t("bookings.emptyMessage")}
              actionLabel={t("common.allTrips")}
              onAction={() => router.push("/passenger")}
            />
          ) : null}

          {screen.showCompleted ? <CompletedBookingsSection screen={screen} /> : null}
          {screen.showCancelled ? <CancelledBookingsSection screen={screen} /> : null}

          {tab === "cancelled" && screen.cancelled.length === 0 ? (
            <EmptyState
              icon="cancel"
              title={t("bookings.tabCancelled")}
              description={t("bookings.emptyCancelled")}
            />
          ) : null}

          {tab === "completed" && screen.completed.length === 0 ? (
            <EmptyState
              icon="check-circle"
              title={t("bookings.tabCompleted")}
              description={t("bookings.emptyMessage")}
            />
          ) : null}

          <AppButton
            label={t("home.checkAvailable")}
            onPress={() => router.push("/passenger")}
            variant="outline"
            size="sm"
            pill
            icon="search"
            iconPosition="left"
            className="mt-1"
          />
        </View>
      )}
    </Screen>
  );
}
