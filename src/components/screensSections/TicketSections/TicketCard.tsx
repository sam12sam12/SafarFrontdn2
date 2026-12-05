import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import QRCode from "react-native-qrcode-svg";

import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import type { Booking, Trip } from "@/lib/api/types";
import { formatTripDate } from "@/lib/dates";
import { colors } from "@/utils/theme";

const STATUS = {
  new: { labelKey: "bookings.statusPending", tone: "amber" as const, icon: "schedule" as const },
  confirmed: { labelKey: "bookings.statusAccepted", tone: "green" as const, icon: "check-circle" as const },
  completed: { labelKey: "bookings.tabCompleted", tone: "slate" as const, icon: "verified" as const },
  cancelled: { labelKey: "bookings.tabCancelled", tone: "red" as const, icon: "cancel" as const },
  rejected: { labelKey: "bookings.statusRejected", tone: "red" as const, icon: "block" as const },
};

export function TicketCard({
  booking,
  trip,
  locale,
  fromCache,
}: {
  booking: Booking;
  trip: Trip;
  locale: string;
  fromCache?: boolean;
}) {
  const { t } = useTranslation();
  const status = STATUS[booking.status];
  const boardable = booking.status === "new" || booking.status === "confirmed";

  return (
    <Card className="overflow-hidden p-0">
      <View className="bg-primarySolid px-4 py-3.5">
        <View className="flex-row items-center justify-between gap-2">
          <Badge label={t("ticket.boardingPass")} tone="slate" icon="confirmation-number" compact />
          <Badge label={t(status.labelKey)} tone={status.tone} icon={status.icon} compact />
        </View>

        <View className="flex-row items-center justify-between mt-3">
          <View className="flex-1">
            <Text className="text-2xl font-bold text-onPrimary">
              {t(`common.${trip.from.toLowerCase()}`)}
            </Text>
            <Text className="text-xs font-semibold text-onPrimary/70 mt-0.5">
              {trip.departTime} {trip.departPeriod}
            </Text>
          </View>
          <View className="items-center px-2">
            <Icon name="directions-car" size={20} color={colors.onPrimary} />
            <View className="h-px w-10 bg-onPrimary/30 mt-1" />
          </View>
          <View className="flex-1 items-end">
            <Text className="text-2xl font-bold text-onPrimary">
              {t(`common.${trip.to.toLowerCase()}`)}
            </Text>
            <Text className="text-xs font-semibold text-onPrimary/70 mt-0.5">
              {trip.arriveTime} {trip.arrivePeriod}
            </Text>
          </View>
        </View>
      </View>

      <View className="items-center px-4 pt-4">
        {fromCache ? (
          <View className="flex-row items-center gap-1.5 rounded-full bg-warningSoft px-2.5 py-1 mb-3">
            <Icon name="cloud-off" size={12} color={colors.warning} />
            <Text className="text-2xs font-bold text-warning">{t("ticket.offline")}</Text>
          </View>
        ) : null}

        {boardable ? (
          <>
            <View className="rounded-base bg-white p-3">
              <QRCode
                value={`expresshighway://ticket/${booking.id}`}
                size={148}
                color="#0B1220"
                backgroundColor="#FFFFFF"
              />
            </View>
            <Text className="text-base-lg font-bold tracking-[2px] text-text mt-3">
              {booking.code}
            </Text>
            <Text className="text-2xs text-muted mt-0.5">{t("ticket.showAtBoarding")}</Text>
          </>
        ) : (
          <View className="items-center py-3">
            <Icon name="cancel" size={34} color={colors.error} />
            <Text className="text-base-lg font-bold text-text mt-2">
              {t("ticket.notValidTitle")}
            </Text>
            <Text className="text-xs text-secText text-center mt-1 leading-4">
              {t("ticket.notValidBody", { status: t(status.labelKey).toLowerCase() })}
            </Text>
            <Text className="text-sm font-bold tracking-[2px] text-muted mt-3">{booking.code}</Text>
          </View>
        )}
      </View>

      <View className="border-t border-dashed border-secBorder mt-4" />

      <View className="flex-row flex-wrap px-4 py-3.5 gap-y-3">
        <Detail icon="calendar-month" label={t("ticket.date")} value={formatTripDate(trip.date, locale)} />
        <Detail icon="event-seat" label={t("common.seat")} value={booking.seats.join(", ")} />
        <Detail icon="place" label={t("ticket.boarding")} value={trip.boardingPoint} />
        <Detail icon="door-front" label={t("ticket.gate")} value={trip.gate ?? "—"} />
      </View>
    </Card>
  );
}

function Detail({
  icon,
  label,
  value,
}: {
  icon: "calendar-month" | "event-seat" | "place" | "door-front";
  label: string;
  value: string;
}) {
  return (
    <View className="w-1/2 flex-row items-start gap-2 pe-2">
      <Icon name={icon} size={15} color={colors.secText} />
      <View className="flex-1">
        <Text className="text-2xs font-bold uppercase tracking-[0.8px] text-muted">{label}</Text>
        <Text className="text-sm font-semibold text-text mt-0.5" numberOfLines={2}>
          {value}
        </Text>
      </View>
    </View>
  );
}
