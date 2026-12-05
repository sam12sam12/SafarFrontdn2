import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import type { Booking } from "@/lib/api/types";
import { colors } from "@/utils/theme";

export function TicketPassengersCard({ booking }: { booking: Booking }) {
  const { t } = useTranslation();
  const passengers: { seat: string; name: string; phone?: string; price: number }[] =
    booking.passengers.length > 0
      ? booking.passengers
      : booking.seats.map((seat) => ({ seat, name: booking.passengerName, price: 0 }));

  return (
    <Card>
      <View className="flex-row items-center justify-between">
        <Text className="text-lg font-bold text-text">{t("ticket.passengers")}</Text>
        <Text className="text-sm text-secText">{t("payment.seatsCount", { count: passengers.length })}</Text>
      </View>

      <View className="mt-2">
        {passengers.map((passenger) => (
          <View
            key={passenger.seat}
            className="flex-row items-center gap-3 py-2.5 border-b border-border last:border-b-0"
          >
            <View className="w-8 h-8 rounded-full bg-primarySoft items-center justify-center">
              <Text className="text-xs font-bold text-primary">{passenger.seat}</Text>
            </View>
            <View className="flex-1">
              <Text className="text-base font-bold text-text" numberOfLines={1}>
                {passenger.name}
              </Text>
              {passenger.phone ? (
                <Text className="text-xs text-secText mt-0.5" numberOfLines={1}>
                  {passenger.phone}
                </Text>
              ) : null}
            </View>
            <View className="flex-row items-center gap-1">
              <Icon name="event-seat" size={13} color={colors.muted} />
              <Text className="text-2xs text-muted">{t("ticket.seat", { seat: passenger.seat })}</Text>
            </View>
          </View>
        ))}
      </View>
    </Card>
  );
}
