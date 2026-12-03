import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { DetailRow } from "@/components/ui/DetailRow";
import type { Booking } from "@/lib/api/types";

export function ConfirmedPaymentCard({
  booking,
  paid,
  method,
}: {
  booking: Booking;
  paid: boolean;
  method: string;
}) {
  const { t } = useTranslation();

  return (
    <Card>
      <View className="flex-row items-center justify-between gap-2">
        <Text className="text-base-lg font-bold text-text">{t("confirmed.paymentSummary")}</Text>
        <Badge
          label={paid ? t("bookings.paid") : t("common.due")}
          tone={paid ? "green" : "amber"}
          icon={paid ? "verified" : "payments"}
        />
      </View>

      <DetailRow className="mt-1.5" label={t("payment.method")} value={method} />
      <DetailRow
        className="border-t border-border"
        label={t("confirmed.amount")}
        value={`${booking.amount.toLocaleString("en-US")} ${t("common.afn")}`}
      />
      <DetailRow
        className="border-t border-border"
        label={t("confirmed.reference")}
        value={booking.reference ?? booking.code}
        tone="muted"
      />
    </Card>
  );
}
