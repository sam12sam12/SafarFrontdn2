import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { DetailRow } from "@/components/ui/DetailRow";
import type { Booking, Trip } from "@/lib/api/types";
import { formatDayMonth } from "@/lib/dates";

export function ConfirmedBookingCard({
  booking,
  trip,
  locale,
}: {
  booking: Booking;
  trip: Trip;
  locale: string;
}) {
  const { t } = useTranslation();
  const pending = booking.status === "new";

  return (
    <Card>
      <View className="flex-row items-center justify-between gap-2">
        <Text className="text-base-lg font-bold text-text">{t("confirmed.bookingDetails")}</Text>
        <Badge label={booking.code} tone="dark" icon="confirmation-number" />
      </View>

      <View className="flex-row items-center gap-2 mt-2 mb-1">
        <Badge
          label={pending ? t("bookings.statusPending") : t("bookings.statusAccepted")}
          tone={pending ? "amber" : "green"}
          icon={pending ? "schedule" : "check-circle"}
        />
        <Text className="flex-1 text-2xs text-secText">
          {pending ? t("confirmed.pendingHint") : t("confirmed.acceptedHint")}
        </Text>
      </View>

      <DetailRow className="mt-1.5" label={t("common.passenger")} value={booking.passengerName} />
      <DetailRow
        className="border-t border-border"
        label={t("common.seat")}
        value={booking.seats.join(", ") || "—"}
      />
      <DetailRow
        className="border-t border-border"
        label={t("confirmed.departure")}
        value={`${trip.departTime} ${trip.departPeriod} · ${formatDayMonth(trip.date, locale)}`}
      />
      <DetailRow
        className="border-t border-border"
        label={t("confirmed.boardingPoint")}
        value={trip.boardingPoint}
      />
      {booking.luggage ? (
        <DetailRow
          className="border-t border-border"
          label={t("confirmed.luggage")}
          value={booking.luggage}
        />
      ) : null}
      {booking.note ? (
        <DetailRow
          className="border-t border-border"
          label={t("confirmed.note")}
          value={booking.note}
        />
      ) : null}
    </Card>
  );
}
