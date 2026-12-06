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
import { Ripple } from "@/components/ui/Ripple";
import { showToast } from "@/components/ui/Toast";
import type { Booking, Trip } from "@/lib/api/types";
import { hasDeparted } from "@/lib/dates";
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
  // The request stays the passenger's to correct only until the car leaves;
  // after that the desk owns any change.
  const canEdit =
    pending && !hasDeparted(trip.date, trip.departTime, trip.departPeriod);
  // A finished trip has nothing left to open; until then the summary is a door
  // into the trip details screen.
  const tripOpen = trip.status !== "completed";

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

        {/* The one thing the passenger can still do about a pending request,
         * directly under the reason they might want to: the desk has not
         * accepted it yet. */}
        {canEdit ? (
          <Card className="p-0 overflow-hidden border-primary/40">
            <Ripple
              onPress={() =>
                router.push({
                  pathname: "/passenger/edit-request/[id]",
                  params: { id: booking.id },
                })
              }
              accessibilityLabel={t("editRequest.title")}
              className="flex-row items-center gap-3 px-3 py-3"
            >
              <View className="w-10 h-10 rounded-full bg-primarySoft items-center justify-center">
                <Icon name="edit" size={18} color={colors.primary} />
              </View>
              <View className="flex-1">
                <Text className="text-base-lg font-bold text-text">{t("editRequest.title")}</Text>
                <Text className="text-xs text-secText mt-0.5">{t("editRequest.shortBody")}</Text>
              </View>
              <Icon name="chevron-right" size={18} color={colors.primary} />
            </Ripple>
          </Card>
        ) : null}

        <ConfirmedBookingCard booking={booking} trip={trip} locale={i18n.language} />
        <BookingSeatsCard booking={booking} trip={trip} />
        <TripSummaryCard
          trip={trip}
          driver={driver ?? undefined}
          onPress={
            tripOpen
              ? () => router.push({ pathname: "/passenger/trip/[id]", params: { id: trip.id } })
              : undefined
          }
        />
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
