import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { CheckoutSeatMap } from "@/components/screensSections/CheckoutSections/CheckoutSeatMap";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { DetailRow } from "@/components/ui/DetailRow";
import type { Seat } from "@/lib/api/types";

/** The cabin carries each held seat's fare, so the total is the only line under
 * it. No hidden add-ons can appear between here and the booking. */
export function CheckoutPriceCard({ seats, allSeats }: { seats: Seat[]; allSeats: Seat[] }) {
  const { t } = useTranslation();
  const total = seats.reduce((sum, seat) => sum + seat.price, 0);

  return (
    <Card>
      <View className="flex-row items-center justify-between gap-2">
        <Text className="text-xl font-bold text-text">{t("payment.fareBreakdown")}</Text>
        <Badge label={t("payment.payAtBoardingShort")} tone="amber" compact />
      </View>

      <View className="flex-row items-center justify-between mt-2">
        <Text className="text-2xs font-bold uppercase tracking-[0.9px] text-muted">
          {t("payment.selectedSeats")}
        </Text>
        <Text className="text-2xs font-semibold text-secText">
          {t("payment.seatsCount", { count: seats.length })}
        </Text>
      </View>

      <CheckoutSeatMap seats={seats} allSeats={allSeats} />

      <View className="mt-2">
        <DetailRow
          className="border-t border-border pt-2"
          label={t("payment.totalAmount")}
          value={`${total.toLocaleString("en-US")} ${t("common.afn")}`}
        />
      </View>

      <Text className="text-2xs text-muted mt-2 leading-4">{t("payment.fareNote")}</Text>
    </Card>
  );
}
