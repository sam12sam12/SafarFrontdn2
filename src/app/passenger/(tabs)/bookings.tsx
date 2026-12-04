import {
  BookingRowItem,
  bookingEmptyState,
  toBookingRows,
  type BookingRow,
} from "@/components/screensSections/PassengerBookingsSections/PassengerBookingRows";
import { BookingsSkeleton } from "@/components/skeletons/PassengerSkeletons";
import { AppButton } from "@/components/ui/AppButton";
import { AppHeader } from "@/components/ui/AppHeader";
import { Screen } from "@/components/ui/Screen";
import { ScreenList } from "@/components/ui/ScreenList";
import { Segmented } from "@/components/ui/Segmented";
import { usePassengerBookings } from "@/hooks/usePassengerBookings";

export default function PassengerBookingsScreen() {
  const screen = usePassengerBookings();
  const { t, router, tab, setTab, tabs, bookingsQuery, refreshing, refresh } = screen;

  if (bookingsQuery.isLoading) {
    return (
      <Screen contentClassName="pb-8">
        <AppHeader title={t("bookings.title")} showBack={false} />
        <BookingsSkeleton />
      </Screen>
    );
  }

  return (
    <ScreenList<BookingRow>
      header={<AppHeader title={t("bookings.title")} showBack={false} />}
      data={toBookingRows(screen)}
      keyExtractor={(row) => `${row.kind}-${row.booking.id}`}
      getItemType={(row) => row.kind}
      itemGap={12}
      contentContainerClassName="px-4 pb-8"
      listHeader={
        <Segmented options={tabs} value={tab} onChange={setTab} compact />
      }
      listFooter={<AppButton label={t("home.checkAvailable")} onPress={() => router.push("/passenger")} variant="outline" size="sm" pill icon="search" iconPosition="left" className="mt-1" />}
      empty={bookingEmptyState(screen)}
      renderItem={({ item }) => <BookingRowItem row={item} screen={screen} />}
      refreshing={refreshing}
      onRefresh={refresh}
    />
  );
}
