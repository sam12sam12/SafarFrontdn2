import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { showToast } from "@/components/ui/Toast";
import { callPhone, sendSms, shareMessage } from "@/lib/actions";
import type { Trip } from "@/lib/api/types";
import { formatTripDate } from "@/lib/dates";

type Props = {
  trip: Trip;
  driverPhone?: string;
  canCancel: boolean;
  onCancel: () => void;
};

/** Only for a passenger holding a booking on this departure. */
export function TripTicketActions({ trip, driverPhone, canCancel, onCancel }: Props) {
  const { t, i18n } = useTranslation();

  const stillNothing = () => showToast("info", t("common.callDriver"), t("ticket.noDriverPhone"));

  return (
    <View className="gap-2">
      <View className="flex-row gap-2">
        <AppButton
          label={t("common.callDriver")}
          onPress={async () => {
            if (!(await callPhone(driverPhone))) stillNothing();
          }}
          variant="secondary"
          size="sm"
          icon="phone"
          iconPosition="left"
          className="flex-1"
        />
        <AppButton
          label={t("driverDetails.message")}
          onPress={async () => {
            if (!(await sendSms(driverPhone, t("ticket.smsBody", { code: trip.code })))) {
              stillNothing();
            }
          }}
          variant="secondary"
          size="sm"
          icon="sms"
          iconPosition="left"
          className="flex-1"
        />
      </View>
      <AppButton
        label={t("common.shareTrip")}
        onPress={() =>
          shareMessage({
            title: t("ticket.shareTitle", { code: trip.code }),
            message: t("ticket.shareMessage", {
              code: trip.code,
              from: t(`common.${trip.from.toLowerCase()}`),
              to: t(`common.${trip.to.toLowerCase()}`),
              date: formatTripDate(trip.date, i18n.language),
              time: `${trip.departTime} ${trip.departPeriod}`,
              seats: "—",
            }),
            copiedTitle: t("ticket.copied"),
            copiedBody: t("ticket.copiedSub"),
            failedTitle: t("ticket.shareFailed"),
            failedBody: t("ticket.shareFailedSub"),
          })
        }
        variant="secondary"
        size="sm"
        icon="share"
        iconPosition="left"
      />

      {canCancel ? (
        <AppButton
          label={t("bookings.cancelBooking")}
          onPress={onCancel}
          variant="danger"
          size="sm"
        />
      ) : null}
    </View>
  );
}
