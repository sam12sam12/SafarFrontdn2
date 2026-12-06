import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Card } from "@/components/ui/Card";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import { showToast } from "@/components/ui/Toast";
import { callPhone, sendSms, shareMessage } from "@/lib/actions";
import type { Trip } from "@/lib/api/types";
import { formatTripDate } from "@/lib/dates";
import { colors } from "@/utils/theme";

type Props = {
  trip: Trip;
  driverPhone?: string;
  /** The passenger's own seats, so a shared trip reads like their ticket. */
  seats: string[];
  canCancel: boolean;
  onCancel: () => void;
  /** Only a request the desk has not accepted yet can still be corrected. */
  onEdit?: () => void;
};

/** One quiet action cell: a ringed glyph over a short label. Three of these in
 * a row read as a contact strip and keep the card calm — no competing solid
 * buttons, and the destructive one is not given the same weight as calling. */
function TripAction({
  icon,
  label,
  onPress,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
}) {
  return (
    <Ripple
      onPress={onPress}
      accessibilityLabel={label}
      className="flex-1 items-center gap-1.5 py-1.5"
    >
      <View className="w-10 h-10 rounded-full bg-primarySoft items-center justify-center">
        <Icon name={icon} size={19} color={colors.primary} />
      </View>
      <Text className="text-2xs font-semibold text-secText" numberOfLines={1}>
        {label}
      </Text>
    </Ripple>
  );
}

/** Only for a passenger holding a booking on this departure. */
export function TripTicketActions({
  trip,
  driverPhone,
  seats,
  canCancel,
  onCancel,
  onEdit,
}: Props) {
  const { t, i18n } = useTranslation();

  const stillNothing = () => showToast("info", t("common.callDriver"), t("ticket.noDriverPhone"));

  const call = async () => {
    if (!(await callPhone(driverPhone))) stillNothing();
  };

  const message = async () => {
    const body = t("ticket.smsBody", { code: trip.code });
    if (!(await sendSms(driverPhone, body))) stillNothing();
  };

  const share = () =>
    shareMessage({
      title: t("ticket.shareTitle", { code: trip.code }),
      message: t("ticket.shareMessage", {
        code: trip.code,
        from: t(`common.${trip.from.toLowerCase()}`),
        to: t(`common.${trip.to.toLowerCase()}`),
        date: formatTripDate(trip.date, i18n.language),
        time: `${trip.departTime} ${trip.departPeriod}`,
        seats: seats.join(", "),
      }),
      copiedTitle: t("ticket.copied"),
      copiedBody: t("ticket.copiedSub"),
      failedTitle: t("ticket.shareFailed"),
      failedBody: t("ticket.shareFailedSub"),
    });

  return (
    <Card>
      {onEdit ? (
        <Ripple
          onPress={onEdit}
          accessibilityLabel={t("editRequest.title")}
          className="flex-row items-center gap-2.5 rounded-base bg-primarySoft px-3 py-2.5 mb-3"
        >
          <Icon name="edit" size={16} color={colors.primary} />
          <Text className="flex-1 text-sm font-bold text-primary">{t("editRequest.title")}</Text>
          <Icon name="chevron-right" size={16} color={colors.primary} />
        </Ripple>
      ) : null}

      <View className="flex-row items-center">
        <TripAction icon="call" label={t("common.callDriver")} onPress={call} />
        <View className="w-px self-stretch bg-border my-1" />
        <TripAction icon="sms" label={t("driverDetails.message")} onPress={message} />
        <View className="w-px self-stretch bg-border my-1" />
        <TripAction icon="share" label={t("common.shareTrip")} onPress={share} />
      </View>

      {canCancel ? (
        <Ripple
          onPress={onCancel}
          className="flex-row items-center justify-center gap-1.5 mt-1.5 pt-2.5 border-t border-border"
        >
          <Icon name="cancel" size={14} color={colors.error} />
          <Text className="text-xs font-semibold text-error">{t("bookings.cancelBooking")}</Text>
        </Ripple>
      ) : null}
    </Card>
  );
}
