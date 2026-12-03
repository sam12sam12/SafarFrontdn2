import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Card } from "@/components/ui/Card";
import { DetailRow } from "@/components/ui/DetailRow";
import { Icon } from "@/components/ui/Icon";
import type { Booking } from "@/lib/api/types";
import { colors } from "@/utils/theme";

/** How it was paid, the reference, and the amount. */
export function ReceiptPaymentCard({ booking }: { booking: Booking }) {
  const { t } = useTranslation();

  return (
    <Card>
      <Text className="text-base-lg font-bold text-text">{t("confirmed.paymentSummary")}</Text>
      <View className="mt-1.5">
        <DetailRow
          label={t("payment.method")}
          value={booking.payment === "hesabpay" ? t("confirmed.hesabpay") : t("confirmed.cash")}
        />
        <DetailRow
          className="border-t border-border"
          label={t("confirmed.reference")}
          value={booking.reference ?? booking.code}
          tone="muted"
        />
        <DetailRow
          className="border-t border-border"
          label={t("bookings.totalPaid")}
          value={`${booking.amount.toLocaleString("en-US")} ${t("common.afn")}`}
        />
      </View>

      <View className="flex-row items-center gap-2 mt-3 rounded-base bg-elevated border border-secBorder px-3 py-2.5">
        <Icon name="verified-user" size={15} color={colors.success} />
        <Text className="text-xs text-secText flex-1">{t("receipt.footer")}</Text>
      </View>
    </Card>
  );
}
