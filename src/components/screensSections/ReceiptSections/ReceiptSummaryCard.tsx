import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { DetailRow } from "@/components/ui/DetailRow";
import { Icon } from "@/components/ui/Icon";
import type { Booking, Trip } from "@/lib/api/types";
import { formatDateWithYear } from "@/lib/dates";
import { colors } from "@/utils/theme";

type Props = { booking: Booking; trip?: Trip };

/** Agency header plus the booking's own rows. */
export function ReceiptSummaryCard({ booking, trip }: Props) {
  const { t, i18n } = useTranslation();
  const paid = booking.paymentStatus === "paid";

  return (
    <Card>
      <View className="flex-row items-center gap-2.5">
        <View className="w-10 h-10 rounded-base bg-primarySoft items-center justify-center">
          <Icon name="receipt-long" size={20} color={colors.primary} />
        </View>
        <View className="flex-1">
          <Text className="text-base-lg font-bold text-text">Express Highway</Text>
          <Text className="text-xs text-secText mt-0.5">
            {trip
              ? `${t(`common.${trip.from.toLowerCase()}`)} → ${t(`common.${trip.to.toLowerCase()}`)}`
              : t("common.officialNetwork")}
          </Text>
        </View>
        <Badge
          label={paid ? t("bookings.paid") : t("common.due")}
          tone={paid ? "green" : "amber"}
          compact
        />
      </View>

      <View className="mt-3">
        <DetailRow label={t("bookings.bookingId")} value={booking.code} />
        <DetailRow
          className="border-t border-border"
          label={t("common.passenger")}
          value={booking.passengerName}
        />
        <DetailRow
          className="border-t border-border"
          label={t("common.seat")}
          value={booking.seats.join(", ")}
        />
        {trip ? (
          <DetailRow
            className="border-t border-border"
            label={t("bookings.departsLabel")}
            value={`${trip.departTime} ${trip.departPeriod} · ${formatDateWithYear(trip.date, i18n.language)}`}
          />
        ) : null}
        {booking.luggage ? (
          <DetailRow
            className="border-t border-border"
            label={t("confirmed.luggage")}
            value={booking.luggage}
          />
        ) : null}
      </View>
    </Card>
  );
}
