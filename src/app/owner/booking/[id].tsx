import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { BookingCabinCard } from "@/components/screensSections/OwnerBookingSections/BookingCabinCard";
import { BookingCustomerCard } from "@/components/screensSections/OwnerBookingSections/BookingCustomerCard";
import { BookingDetailHeader } from "@/components/screensSections/OwnerBookingSections/BookingDetailHeader";
import { BookingDetailState } from "@/components/screensSections/OwnerBookingSections/BookingDetailState";
import { BookingMoneyCard } from "@/components/screensSections/OwnerBookingSections/BookingMoneyCard";
import { BookingRequestsCard } from "@/components/screensSections/OwnerBookingSections/BookingRequestsCard";
import { TripRouteHero } from "@/components/trip/TripRouteHero";
import { AppButton } from "@/components/ui/AppButton";
import { Screen } from "@/components/ui/Screen";
import { showToast } from "@/components/ui/Toast";
import { useOwnerBookingDetail } from "@/hooks/useOwnerBookingDetail";
import { callPhone, sendSms } from "@/lib/actions";
import { formatTripDate } from "@/lib/dates";

/**
 * One trip's booking request, in the same order the owner thinks about it:
 * the passenger, the trip, the cabin and who holds which seat, everyone
 * requesting this departure, then what this specific request paid.
 */
export default function OwnerBookingDetailsScreen() {
  const { i18n } = useTranslation();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const detail = useOwnerBookingDetail(id);
  const { t, booking, trip, driver, bookingQuery } = detail;

  const contactFailed = () =>
    showToast("error", t("owner.contactFailed"), t("owner.contactFailedBody"));

  if (bookingQuery.isLoading || !booking) {
    return <BookingDetailState loading={bookingQuery.isLoading} />;
  }

  return (
    <Screen
      contentClassName="pb-8"
      refreshing={bookingQuery.isRefetching}
      onRefresh={() => bookingQuery.refetch()}
      footer={
        // Pending requests are accepted/declined individually in the list
        // below — no page-level confirm action duplicating that.
        		booking.status !== "new" ? (
		  <View className="flex-row gap-2.5 px-4 py-3 bg-mainBack border-t border-border">
			<AppButton
			  label={t("owner.call")}
			  icon="phone"
			  iconPosition="left"
			  variant="secondary"
			  onPress={async () => {
				if (!(await callPhone(booking.phone))) contactFailed();
			  }}
			  className="flex-1"
			/>
			<AppButton
			  label={t("owner.messagePassenger")}
			  icon="sms"
			  iconPosition="left"
			  onPress={async () => {
				if (!(await sendSms(booking.phone))) contactFailed();
			  }}
			  className="flex-1"
			/>
		  </View>
		) : undefined
      }
    >
      <BookingDetailHeader detail={detail} />

      <View className="px-4 gap-3">
        <BookingCustomerCard
          sectionLabel={t("owner.customerSection")}
          name={booking.passengerName}
          phone={booking.phone}
          initials={booking.initials}
          seatsLabel={t("owner.seatLabel", { seats: booking.seats.join(", ") })}
        />

        {trip ? (
          <TripRouteHero
            trip={trip}
            driver={driver}
            			onDriverPress={
			  trip.driverId
				? () =>
					router.push({ pathname: "/owner/driver/[id]", params: { id: trip.driverId! } })
				: undefined
			}
            dateText={formatTripDate(trip.date, i18n.language)}
          />
        ) : null}

        <BookingCabinCard detail={detail} />
        <BookingRequestsCard detail={detail} />
        <BookingMoneyCard detail={detail} />
      </View>
    </Screen>
  );
}
