import { useLocalSearchParams } from "expo-router";

import { TripDetailBody } from "@/components/screensSections/PassengerTripSections/TripDetailBody";
import { TripFooter } from "@/components/screensSections/PassengerTripSections/TripFooter";
import { TripDetailsSkeleton } from "@/components/skeletons/PassengerSkeletons";
import { AppHeader } from "@/components/ui/AppHeader";
import { ConfirmSheet } from "@/components/ui/ConfirmSheet";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen } from "@/components/ui/Screen";
import { useTripDetail } from "@/hooks/useTripDetail";
import LazyMountView from "@/components/ui/LazyMountView";

export default function TripDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const detail = useTripDetail(id);
  const { t, trip, tripQuery, myBooking } = detail;

  // The sticky fare bar only exists while there is something to book; a
  // passenger who already holds this trip sees their seats instead.
  return (
    <Screen
      refreshing={tripQuery.isRefetching}
      onRefresh={() => {
        tripQuery.refetch();
        detail.bookingsQuery.refetch();
      }}
      contentClassName={myBooking ? "pb-8" : "pb-28"}
      footer={
        trip && !myBooking ? (
          <TripFooter
            tripId={trip.id}
            price={trip.price}
            available={detail.available}
            bookable={detail.bookable}
            live={detail.live}
            boarding={detail.boarding}
            done={detail.done}
          />
        ) : null
      }
    >
      <AppHeader title={t("trip.title")} />

      {tripQuery.isError ? (
        <EmptyState
          icon="cloud-off"
          title={t("common.loadFailedTitle")}
          description={t("common.loadFailedBody")}
          actionLabel={t("common.retry")}
          onAction={() => tripQuery.refetch()}
          position="top"
        />
      ) : tripQuery.isLoading || !trip ? (
        <TripDetailsSkeleton />
      ) : (
        <LazyMountView>
          <TripDetailBody detail={detail} />
        </LazyMountView>
      )}

      {myBooking ? (
        <ConfirmSheet
          visible={detail.cancelOpen}
          onClose={() => detail.setCancelOpen(false)}
          title={t("bookings.cancelTitle")}
          message={t("bookings.cancelBody", { code: myBooking.code })}
          confirmLabel={t("bookings.cancelConfirm")}
          cancelLabel={t("bookings.cancelKeep")}
          onConfirm={detail.cancel}
        />
      ) : null}
    </Screen>
  );
}
