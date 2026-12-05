import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { ConfirmedActions } from "@/components/screensSections/BookingConfirmedSections/ConfirmedActions";
import { ConfirmedBookingCard } from "@/components/screensSections/BookingConfirmedSections/ConfirmedBookingCard";
import { ConfirmedBackdrop, ConfirmedHero } from "@/components/screensSections/BookingConfirmedSections/ConfirmedHero";
import { ConfirmedPaymentCard } from "@/components/screensSections/BookingConfirmedSections/ConfirmedPaymentCard";
import { ConfirmedTipsCard } from "@/components/screensSections/BookingConfirmedSections/ConfirmedTipsCard";
import { PendingNoticeCard } from "@/components/screensSections/BookingConfirmedSections/PendingNoticeCard";
import { TripSummaryCard } from "@/components/passenger/TripSummaryCard";
import { TripDetailsSkeleton } from "@/components/skeletons/PassengerSkeletons";
import { AppHeader } from "@/components/ui/AppHeader";
import { HeaderIcon } from "@/components/ui/HeaderIcon";
import { Screen } from "@/components/ui/Screen";
import { useRefreshQueries } from "@/hooks/useRefreshQueries";
import { useBookingQuery } from "@/lib/queries/bookingsQueries";
import { useDriverQuery } from "@/lib/queries/driversQueries";
import { useTripQuery } from "@/lib/queries/tripsQueries";
import { minusMinutes } from "@/lib/format";
import { refreshBookingConfirmed } from "@/utils/helpers/refreshers";

export default function BookingConfirmedScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const bookingQuery = useBookingQuery(id);
  const { data: booking } = bookingQuery;
  const tripQuery = useTripQuery(booking?.tripId);
  const { data: trip } = tripQuery;
  const { data: driver } = useDriverQuery(trip?.driverId);
  const { isRefreshing, onRefresh } = useRefreshQueries(
    refreshBookingConfirmed(id, booking?.tripId),
  );

  const pending = booking?.status === "new";
  const fromCity = trip ? t(`common.${trip.from.toLowerCase()}`) : t("common.kandahar");
  const toCity = trip ? t(`common.${trip.to.toLowerCase()}`) : t("common.kabul");

  return (
    <Screen
      contentClassName="pb-10"
      refreshing={isRefreshing}
      onRefresh={onRefresh}
    >
      <ConfirmedBackdrop />

      <AppHeader
        title={pending ? t("confirmed.pendingHeader") : t("confirmed.header")}
        showBack={false}
        right={
          <HeaderIcon
            icon="close"
            accessibilityLabel={t("common.close")}
            onPress={() => router.replace("/passenger")}
          />
        }
      />

      {bookingQuery.isLoading || tripQuery.isLoading ? (
        <TripDetailsSkeleton />
      ) : (
        <View className="px-4">
          <ConfirmedHero fromCity={fromCity} toCity={toCity} pending={pending} />

          {trip && booking ? (
            <View className="gap-3 mt-5">
              <ConfirmedBookingCard booking={booking} trip={trip} locale={i18n.language} />
              <TripSummaryCard trip={trip} driver={driver ?? undefined} />
              {pending ? <PendingNoticeCard /> : null}
              <ConfirmedPaymentCard
                booking={booking}
                paid={booking.paymentStatus === "paid"}
                method={
                  booking.payment === "hesabpay" ? t("confirmed.hesabpay") : t("confirmed.cash")
                }
              />
              {pending ? null : (
                <ConfirmedTipsCard
                  gate={trip.gate ?? "3"}
                  boardingCutoff={`${minusMinutes(trip.departTime, 30)} ${trip.departPeriod}`}
                />
              )}
              <ConfirmedActions tripId={trip.id} />
            </View>
          ) : null}
        </View>
      )}
    </Screen>
  );
}
