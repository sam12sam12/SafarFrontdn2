import { useRouter } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { BookingSeatsCard } from "@/components/screensSections/BookingConfirmedSections/BookingSeatsCard";
import { ConfirmedBookingCard } from "@/components/screensSections/BookingConfirmedSections/ConfirmedBookingCard";
import { ConfirmedPaymentCard } from "@/components/screensSections/BookingConfirmedSections/ConfirmedPaymentCard";
import { TripSummaryCard } from "@/components/passenger/TripSummaryCard";
import { AppButton } from "@/components/ui/AppButton";
import { Card } from "@/components/ui/Card";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { Icon } from "@/components/ui/Icon";
import { showToast } from "@/components/ui/Toast";
import type { Booking, Trip } from "@/lib/api/types";
import { useCancelBookingMutation } from "@/lib/queries/bookingsQueries";
import { useDriverQuery } from "@/lib/queries/driversQueries";
import { cn } from "@/utils/cn";
import { colors } from "@/utils/theme";

/**
 * A booking the desk has not accepted yet is not a ticket: no QR, no calendar,
 * no boarding pass. It shows what was requested, what happens next, and the
 * one action that still belongs to the passenger — cancelling the request.
 */
export function BookingNotConfirmedContent({ booking, trip }: { booking: Booking; trip: Trip }) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { data: driver } = useDriverQuery(trip.driverId);
  const cancelBooking = useCancelBookingMutation();
  const [cancelOpen, setCancelOpen] = useState(false);
  const pending = booking.status === "new";

  const statusLabel =
    booking.status === "rejected"
      ? t("bookings.statusRejected")
      : booking.status === "cancelled"
        ? t("bookings.tabCancelled")
        : t("bookings.statusPending");

  return (
    <>
      <View className="px-4 gap-3">
        <Card className={cn("border", pending ? "border-warning" : "border-error")}>
          <View className="flex-row items-start gap-3">
            <View
              className={cn(
                "w-10 h-10 rounded-full items-center justify-center",
                pending ? "bg-warningSoft" : "bg-errorSoft",
              )}
            >
              <Icon
                name={pending ? "hourglass-top" : "block"}
                size={19}
                color={pending ? colors.warning : colors.error}
              />
            </View>
            <View className="flex-1">
              <Text className="text-base-lg font-bold text-text">
                {pending ? t("ticket.requestPendingTitle") : t("ticket.notValidTitle")}
              </Text>
              <Text className="text-sm text-secText mt-1 leading-5">
                {pending
                  ? t("ticket.requestPendingBody", { seats: booking.seats.join(", ") })
                  : t("ticket.notValidBody", { status: statusLabel })}
              </Text>
            </View>
          </View>
        </Card>

        <ConfirmedBookingCard booking={booking} trip={trip} locale={i18n.language} />
        <BookingSeatsCard booking={booking} trip={trip} />
        <TripSummaryCard trip={trip} driver={driver ?? undefined} />
        <ConfirmedPaymentCard booking={booking} />

        <View className="flex-row gap-2.5 mt-2">
          <AppButton
            className="flex-1"
            label={t("bookings.title")}
            icon="confirmation-number"
            onPress={() => router.dismissTo("/passenger/bookings")}
          />
          <AppButton
            className="flex-1"
            variant="secondary"
            label={t("ticket.support")}
            icon="headphones"
            onPress={() => router.dismissTo("/passenger/support")}
          />
        </View>

        {pending ? (
          <AppButton
            label={t("bookings.cancelTitle")}
            variant="ghost"
            size="sm"
            icon="cancel"
            onPress={() => setCancelOpen(true)}
          />
        ) : null}
      </View>

      <ConfirmationModal
        visible={cancelOpen}
        danger
        title={t("bookings.cancelTitle")}
        description={t("bookings.cancelPolicyBody", { code: booking.code })}
        confirmLabel={t("bookings.cancelConfirm")}
        cancelLabel={t("bookings.cancelKeep")}
        onConfirm={() =>
          cancelBooking.mutate(booking.id, {
            onSuccess: () => {
              setCancelOpen(false);
              showToast("success", t("bookings.cancelledToast"), t("bookings.cancelledToastSub"));
            },
            onError: () => showToast("error", t("bookings.cancelFailed"), t("bookings.cancelFailedSub")),
          })
        }
        onCancel={() => setCancelOpen(false)}
      />
    </>
  );
}
