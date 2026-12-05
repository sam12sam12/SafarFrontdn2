import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { DetailRow } from "@/components/ui/DetailRow";
import { Icon } from "@/components/ui/Icon";
import type { Booking } from "@/lib/api/types";
import { colors } from "@/utils/theme";

/** Payment truth: unpaid means pay at boarding; a cancellation of a paid fare
 * shows "refund pending", never "refunded" until operations says so. */
export function TicketPaymentCard({ booking }: { booking: Booking }) {
  const { t } = useTranslation();
  const paid = booking.paymentStatus === "paid";
  const refundPending = booking.refundStatus === "pending";
  const refunded = booking.refundStatus === "refunded";
  const cancelled = booking.status === "cancelled" || booking.status === "rejected";

  return (
    <Card>
      <View className="flex-row items-center justify-between gap-2">
        <Text className="text-lg font-bold text-text">{t("ticket.payment")}</Text>
        <Badge
          label={
            cancelled && !paid
              ? t("payment.cancelledBadge")
              : paid
                ? t("bookings.paid")
                : t("payment.payAtBoardingShort")
          }
          tone={cancelled && !paid ? "slate" : paid ? "green" : "amber"}
          icon={cancelled && !paid ? "block" : paid ? "verified" : "payments"}
        />
      </View>

      <DetailRow
        className="mt-1.5"
        label={t("payment.method")}
        value={
          booking.payment === "cash" ? t("payment.cashAtBoarding") : t("confirmed.hesabpayLegacy")
        }
      />
      <DetailRow
        className="border-t border-border"
        label={t("confirmed.amount")}
        value={`${booking.amount.toLocaleString("en-US")} ${t("common.afn")}`}
      />
      {booking.reference ? (
        <DetailRow
          className="border-t border-border"
          label={t("confirmed.reference")}
          value={booking.reference}
          tone="muted"
        />
      ) : null}

      {refundPending || refunded ? (
        <View className="flex-row items-start gap-2 rounded-base bg-warningSoft px-3 py-2.5 mt-3">
          <Icon
            name={refunded ? "check-circle" : "hourglass-top"}
            size={15}
            color={refunded ? colors.success : colors.warning}
          />
          <Text className="flex-1 text-xs text-secText leading-4">
            {refunded
              ? t("ticket.refundDone", {
                  amount: `${booking.amount.toLocaleString("en-US")} ${t("common.afn")}`,
                })
              : t("ticket.refundPending", {
                  amount: `${booking.amount.toLocaleString("en-US")} ${t("common.afn")}`,
                })}
          </Text>
        </View>
      ) : !paid ? (
        <Text className="text-2xs text-muted leading-4 mt-2">
          {cancelled ? t("payment.cancelledNoCharge") : t("ticket.payAtBoardingNote")}
        </Text>
      ) : null}
    </Card>
  );
}
