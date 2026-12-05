import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { DetailRow } from "@/components/ui/DetailRow";
import type { Seat } from "@/lib/api/types";

/** Each seat's own fare, including the front-seat premium, reconciled with the
 * footer total. No hidden add-ons can appear between here and the booking. */
export function CheckoutPriceCard({ seats }: { seats: Seat[] }) {
  const { t } = useTranslation();
  const total = seats.reduce((sum, seat) => sum + seat.price, 0);

  return (
    <Card>
      <View className="flex-row items-center justify-between gap-2">
        <Text className="text-xl font-bold text-text">{t("payment.fareBreakdown")}</Text>
        <Badge label={t("payment.payAtBoardingShort")} tone="amber" compact />
      </View>

      <View className="mt-2">
        {seats.map((seat) => (
          <DetailRow
            key={seat.id}
            label={
              seat.legroom
                ? t("payment.seatFareLegroom", { seat: seat.id })
                : t("payment.seatFare", { seat: seat.id })
            }
            value={`${seat.price.toLocaleString("en-US")} ${t("common.afn")}`}
          />
        ))}
        <DetailRow
          className="border-t border-border mt-1 pt-2"
          label={t("payment.totalAmount")}
          value={`${total.toLocaleString("en-US")} ${t("common.afn")}`}
        />
      </View>

      <Text className="text-2xs text-muted mt-2 leading-4">{t("payment.fareNote")}</Text>
    </Card>
  );
}
