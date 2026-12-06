import { useRouter } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { TripSummaryCard } from "@/components/passenger/TripSummaryCard";
import { BookingSeatsCard } from "@/components/screensSections/BookingConfirmedSections/BookingSeatsCard";
import { AppButton } from "@/components/ui/AppButton";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { showToast } from "@/components/ui/Toast";
import { callPhone, openExternal, shareMessage } from "@/lib/actions";
import type { Booking, Trip } from "@/lib/api/types";
import { buildCalendarUrl } from "@/lib/calendar";
import { formatTripDate } from "@/lib/dates";
import { useCancelBookingMutation } from "@/lib/queries/bookingsQueries";
import { useDriverQuery } from "@/lib/queries/driversQueries";

import { BookingNotConfirmedContent } from "./BookingNotConfirmedContent";
import { TicketActions } from "./TicketActions";
import { TicketCard } from "./TicketCard";
import { TicketPassengersCard } from "./TicketPassengersCard";
import { TicketPaymentCard } from "./TicketPaymentCard";

type Props = {
  booking: Booking;
  trip: Trip;
  fromCache: boolean;
};

/** Everything below the ticket header: pass, manifest, payment, trip and the
 * actions that work offline. */
export function TicketScreenContent({ booking, trip, fromCache }: Props) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { data: driver } = useDriverQuery(trip.driverId);
  const cancelBooking = useCancelBookingMutation();
  const [cancelOpen, setCancelOpen] = useState(false);
  const from = t(`common.${trip.from.toLowerCase()}`);
  const to = t(`common.${trip.to.toLowerCase()}`);
  const canCancel = booking.status === "new" || booking.status === "confirmed";

  // The QR pass only exists for an accepted booking — a pending request shows
  // its own status screen instead of a ticket.
  if (booking.status !== "confirmed") {
    return <BookingNotConfirmedContent booking={booking} trip={trip} />;
  }

  const share = () =>
    shareMessage({
      title: t("ticket.shareTitle", { code: booking.code }),
      message: t("ticket.shareMessage", {
        code: booking.code,
        from,
        to,
        date: formatTripDate(trip.date, i18n.language),
        time: `${trip.departTime} ${trip.departPeriod}`,
        seats: booking.seats.join(", "),
      }),
      copiedTitle: t("ticket.copied"),
      copiedBody: t("ticket.copiedSub"),
      failedTitle: t("ticket.shareFailed"),
      failedBody: t("ticket.shareFailedSub"),
    });

  const addToCalendar = async () => {
    const url = buildCalendarUrl(
      booking,
      trip,
      t("ticket.calendarTitle", { from, to }),
      t("ticket.calendarDetails", { code: booking.code, seats: booking.seats.join(", ") }),
    );
    if (!(await openExternal(url))) {
      showToast("error", t("ticket.calendarFailed"), t("ticket.calendarFailedSub"));
    }
  };

  const cancel = () =>
    cancelBooking.mutate(booking.id, {
      onSuccess: () => {
        setCancelOpen(false);
        showToast("success", t("bookings.cancelledToast"), t("bookings.cancelledToastSub"));
      },
      onError: () => showToast("error", t("bookings.cancelFailed"), t("bookings.cancelFailedSub")),
    });

  return (
    <>
      <View className="px-4 gap-3">
        <TicketCard booking={booking} trip={trip} locale={i18n.language} fromCache={fromCache} />
        <TicketPassengersCard booking={booking} />
        <BookingSeatsCard booking={booking} trip={trip} />
        <TicketPaymentCard booking={booking} />
        <TripSummaryCard
          trip={trip}
          driver={driver ?? undefined}
          onPress={
            trip.status !== "completed"
              ? () => router.push({ pathname: "/passenger/trip/[id]", params: { id: trip.id } })
              : undefined
          }
        />
        <TicketActions
          driverPhone={driver?.phone}
          canCancel={canCancel}
          onShare={share}
          onCalendar={addToCalendar}
          onCall={async () => {
            if (await callPhone(driver?.phone)) return;
            showToast("info", t("common.callDriver"), t("ticket.noDriverPhone"));
          }}
          onSupport={() => router.dismissTo("/passenger/support")}
          onTrip={() => router.push({ pathname: "/passenger/trip/[id]", params: { id: trip.id } })}
          onCancel={() => setCancelOpen(true)}
        />
        <AppButton
          label={t("ticket.policies")}
          variant="ghost"
          size="sm"
          icon="description"
          iconPosition="left"
          onPress={() => router.push("/passenger/policies")}
        />
      </View>

      <ConfirmationModal
        visible={cancelOpen}
        danger
        title={t("bookings.cancelTitle")}
        description={t("bookings.cancelPolicyBody", { code: booking.code })}
        confirmLabel={t("bookings.cancelConfirm")}
        cancelLabel={t("bookings.cancelKeep")}
        onConfirm={cancel}
        onCancel={() => setCancelOpen(false)}
      />
    </>
  );
}
