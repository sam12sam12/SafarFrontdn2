import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Card } from "@/components/ui/Card";
import { DetailRow } from "@/components/ui/DetailRow";
import { Icon } from "@/components/ui/Icon";
import type { Booking } from "@/lib/api/types";
import { colors } from "@/utils/theme";

/** How it is paid, the reference only when one exists, and the amount. */
export function ReceiptPaymentCard({ booking }: { booking: Booking }) {
  const { t } = useTranslation();
  const paid = booking.paymentStatus === "paid";

  return (
    <Card>
      <Text className="text-base-lg font-bold text-text">{t("confirmed.paymentSummary")}</Text>
      <View className="mt-1.5">
        <DetailRow
          label={t("payment.method")}
          value={
            booking.payment === "cash"
              ? t("payment.cashAtBoarding")
              : t("confirmed.hesabpayLegacy")
          }
        />
        {booking.reference ? (
          <DetailRow
            className="border-t border-border"
            label={t("confirmed.reference")}
            value={booking.reference}
            tone="muted"
          />
        ) : null}
        <DetailRow
          className="border-t border-border"
          label={paid ? t("bookings.totalPaid") : t("bookings.totalFare")}
          value={`${booking.amount.toLocaleString("en-US")} ${t("common.afn")}`}
        />
      </View>

      <View className="flex-row items-center gap-2 mt-3 rounded-base bg-elevated border border-secBorder px-3 py-2.5">
        <Icon
          name={paid ? "verified-user" : "info-outline"}
          size={15}
          color={paid ? colors.success : colors.secText}
        />
        <Text className="text-xs text-secText flex-1">
          {paid ? t("receipt.footer") : t("receipt.footerUnpaid")}
        </Text>
      </View>
    </Card>
  );
}
