import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { BookingsGuestCard } from "@/components/screensSections/PassengerBookingsSections/BookingsGuestCard";
import {
  BookingRowItem,
  bookingEmptyState,
  toBookingRows,
  type BookingRow,
} from "@/components/screensSections/PassengerBookingsSections/PassengerBookingRows";
import { BookingsSkeleton } from "@/components/skeletons/PassengerSkeletons";
import { AppButton } from "@/components/ui/AppButton";
import { AppHeader } from "@/components/ui/AppHeader";
import { FilterChips } from "@/components/ui/FilterChips";
import { Screen } from "@/components/ui/Screen";
import { ScreenList } from "@/components/ui/ScreenList";
import { usePassengerBookings } from "@/hooks/usePassengerBookings";

export default function PassengerBookingsScreen() {
  const { t } = useTranslation();
  const screen = usePassengerBookings();
  const { router, tab, setTab, tabs, bookingsQuery, refreshing, refresh } = screen;

  const header = <AppHeader title={t("bookings.title")} showBack={false} />;

  if (screen.sessionPending) {
    return (
      <Screen contentClassName="pb-8">
        {header}
        <BookingsSkeleton />
      </Screen>
    );
  }

  // No session, no trips: the board stays empty and offers the way in.
  if (!screen.isSignedIn) {
    return (
      <Screen contentClassName="pb-8">
        {header}
        <BookingsGuestCard />
      </Screen>
    );
  }

  if (bookingsQuery.isLoading) {
    return (
      <Screen contentClassName="pb-8">
        {header}
        <BookingsSkeleton />
      </Screen>
    );
  }

  return (
    <ScreenList<BookingRow>
      scrollKey={tab}
      header={
        <>
          {header}
          <View className="pl-4 pb-1">
            <FilterChips
              options={tabs}
              value={tab}
              onChange={(value) => setTab(value as typeof tab)}
            />
          </View>
        </>
      }
      data={toBookingRows(screen)}
      keyExtractor={(row) => `${row.kind}-${row.booking.id}`}
      getItemType={(row) => row.kind}
      itemGap={12}
      contentContainerClassName="px-4 pb-8"
      listFooter={<AppButton label={t("home.checkAvailable")} onPress={() => router.navigate("/passenger")} variant="outline" size="sm" pill icon="search" iconPosition="left" className="mt-1" />}
      empty={bookingEmptyState(screen)}
      renderItem={({ item }) => <BookingRowItem row={item} screen={screen} />}
      refreshing={refreshing}
      onRefresh={refresh}
    />
  );
}
