import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import type { Booking, Trip } from "@/lib/api/types";
import { formatDateWithYear } from "@/lib/dates";
import { colors } from "@/utils/theme";
import { AppButton } from "../ui/AppButton";
import { Badge } from "../ui/Badge";
import { Card } from "../ui/Card";
import { Icon } from "../ui/Icon";
import { RouteStrip } from "../ui/RouteStrip";

type Props = {
  booking: Booking;
  trip: Trip;
  /** The desk declined the request, rather than the passenger calling it off. */
  rejected?: boolean;
  onBookAgain: () => void;
};

/**
 * A journey the passenger called off — kept in history with its refund state so
 * the corridor is one tap away from being booked again.
 */
export function CancelledBookingCard({ booking, trip, rejected = false, onBookAgain }: Props) {
  const { t, i18n } = useTranslation();
  const refunded = booking.refundStatus === "refunded";
  const refundPending = booking.refundStatus === "pending";
  const cancelledAt = (booking.cancelledAt ?? booking.createdAt).slice(0, 10);

  return (
    <Card className="p-3.5">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-2.5">
          <View className="w-9 h-9 rounded-full bg-errorSoft items-center justify-center">
            <Icon name={rejected ? "block" : "cancel"} size={18} color={colors.error} />
          </View>
          <View>
            <Text className="text-base-lg font-bold text-text">{booking.code}</Text>
            <Text className="text-xs text-secText mt-0.5">
              {rejected
                ? t("bookings.rejectedBody")
                : t("bookings.cancelledOn", {
                    date: formatDateWithYear(cancelledAt, i18n.language),
                  })}
            </Text>
          </View>
        </View>
        <Badge
          label={rejected ? t("bookings.statusRejected") : t("bookings.tabCancelled")}
          tone="red"
          icon={rejected ? "block" : "cancel"}
          compact
        />
      </View>

      <RouteStrip
        className="mt-3"
        fromCity={t(`common.${trip.from.toLowerCase()}`)}
        toCity={t(`common.${trip.to.toLowerCase()}`)}
        departTime={trip.departTime}
        departPeriod={trip.departPeriod}
        arriveTime={trip.arriveTime}
        arrivePeriod={trip.arrivePeriod}
        duration={trip.duration}
        dateText={formatDateWithYear(trip.date, i18n.language)}
      />

      {/* A declined request closes on its own terms: no refund line and no
          "book again" prompt under it. Only a passenger cancellation keeps the
          refund state and the one-tap rebook. */}
      {!rejected && (
        <View className="flex-row items-center justify-between gap-2 mt-3 rounded-base bg-elevated border border-secBorder px-3 py-2.5">
          <View className="flex-row items-center gap-1.5 flex-1">
            <Icon
              name={refunded ? "check-circle" : refundPending ? "hourglass-top" : "schedule"}
              size={14}
              color={refunded ? colors.success : refundPending ? colors.warning : colors.secText}
            />
            <Text className="text-xs font-semibold text-secText" numberOfLines={2}>
              {refunded
                ? t("bookings.refunded", {
                    amount: `${booking.amount.toLocaleString("en-US")} ${t("common.afn")}`,
                  })
                : refundPending
                  ? t("bookings.refundPending", {
                      amount: `${booking.amount.toLocaleString("en-US")} ${t("common.afn")}`,
                    })
                  : t("bookings.noCharge")}
            </Text>
          </View>
          <AppButton
            label={t("bookings.bookAgain")}
            onPress={onBookAgain}
            variant="ghost"
            size="xs"
            icon="replay"
            iconPosition="left"
          />
        </View>
      )}
    </Card>
  );
}
