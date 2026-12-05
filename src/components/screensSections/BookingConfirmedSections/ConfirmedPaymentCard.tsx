import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { DetailRow } from "@/components/ui/DetailRow";
import type { Booking } from "@/lib/api/types";

/** At confirmation nothing has been charged: online payments are not live, so
 * an unpaid booking is the normal state, not an error. */
export function ConfirmedPaymentCard({ booking }: { booking: Booking }) {
  const { t } = useTranslation();
  const paid = booking.paymentStatus === "paid";

  return (
    <Card>
      <View className="flex-row items-center justify-between gap-2">
        <Text className="text-base-lg font-bold text-text">{t("confirmed.paymentSummary")}</Text>
        <Badge
          label={paid ? t("bookings.paid") : t("payment.payAtBoardingShort")}
          tone={paid ? "green" : "amber"}
          icon={paid ? "verified" : "payments"}
        />
      </View>

      <DetailRow
        className="mt-1.5"
        label={t("payment.method")}
        value={booking.payment === "cash" ? t("payment.cashAtBoarding") : t("confirmed.hesabpayLegacy")}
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
      {!paid ? (
        <Text className="text-2xs text-muted mt-2 leading-4">{t("ticket.payAtBoardingNote")}</Text>
      ) : null}
    </Card>
  );
}
