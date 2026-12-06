import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import type { Booking } from "@/lib/api/types";
import { formatNumber } from "@/lib/format";
import { colors } from "@/utils/theme";

type Props = {
  live: boolean;
  boarding: boolean;
  done: boolean;
  available: number;
  price: number;
  boardingPoint: string;
  myBooking?: Booking;
  departLabel: string;
  arriveLabel: string;
};

function LiveCard({ arriveLabel }: { arriveLabel: string }) {
  const { t } = useTranslation();
  return (
    <Card>
      <View className="flex-row items-start justify-between">
        <View>
          <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted">
            {t("trip.estArrival")}
          </Text>
          <View className="flex-row items-baseline gap-1.5 mt-1">
            <Text className="text-3xl font-bold text-primary">{arriveLabel}</Text>
            <Text className="text-xs text-secText">{t("trip.timeLeft", { time: "2h 15m" })}</Text>
          </View>
        </View>
        <View className="items-end gap-1">
          <View className="flex-row items-center gap-1">
            <Icon name="speed" size={14} color={colors.secText} />
            <Text className="text-sm font-semibold text-secText">85 km/h</Text>
          </View>
          <View className="flex-row items-center gap-1">
            <Icon name="wifi" size={14} color={colors.secText} />
            <Text className="text-xs text-secText">{t("trip.liveCorridor")}</Text>
          </View>
        </View>
      </View>

      <View className="flex-row items-center justify-between mt-3 rounded-base bg-primarySoft/60 border border-secBorder px-3 py-2.5">
        <View className="flex-row items-center gap-1.5 flex-1">
          <Icon name="local-cafe" size={15} color={colors.secText} />
          <Text className="text-xs text-secText">
            {t("trip.currentStop")}{" "}
            <Text className="font-semibold text-text">{t("trip.stopName")}</Text>
          </Text>
        </View>
        <Text className="text-xs font-bold text-primary">{t("trip.minLeft", { count: 12 })}</Text>
      </View>
    </Card>
  );
}

/** Whatever the departure's state is right now, in one card. */
export function TripStatusCard(props: Props) {
  const { t } = useTranslation();
  const { live, boarding, done, available, price, boardingPoint, myBooking, departLabel, arriveLabel } =
    props;

  if (live) return <LiveCard arriveLabel={arriveLabel} />;

  if (boarding) {
    return (
      <Card className="flex-row items-center gap-3 border-success/40 bg-successSoft">
        <View className="w-10 h-10 rounded-full bg-card items-center justify-center">
          <Icon name="sensor-occupied" size={20} color={colors.success} />
        </View>
        <View className="flex-1">
          <Text className="text-base-lg font-bold text-text">{t("trip.boardingNow")}</Text>
          <Text className="text-sm text-secText mt-0.5" numberOfLines={1}>
            {t("trip.boardAt", { point: boardingPoint })}
          </Text>
        </View>
      </Card>
    );
  }

  if (done) {
    return (
      <Card className="flex-row items-center gap-3">
        <View className="w-10 h-10 rounded-full bg-disable items-center justify-center">
          <Icon name="check" size={20} color={colors.secText} />
        </View>
        <View className="flex-1">
          <Text className="text-base-lg font-bold text-text">{t("trip.completed")}</Text>
          <Text className="text-sm text-secText mt-0.5">{t("trip.arrivedAt", { time: arriveLabel })}</Text>
        </View>
      </Card>
    );
  }

  return (
    <Card className="flex-row items-center gap-3 py-3.5">
      <View className="w-10 h-10 rounded-full bg-primarySoft items-center justify-center">
        <Icon name="airline-seat-recline-normal" size={20} color={colors.primary} />
      </View>
      <View className="flex-1">
        <Text className="text-2xs font-bold uppercase tracking-[0.9px] text-muted">
          {myBooking ? t("trip.bookedSeat") : t("trip.noSeat")}
        </Text>
        <Text className="text-base-lg font-bold text-text mt-0.5" numberOfLines={1}>
          {myBooking
            ? `${t("common.seat")} ${myBooking.seats.join(" · ")}`
            : available > 0
              ? t("trip.chooseSeat")
              : t("trip.allSeatsBooked")}
        </Text>
      </View>
      <View className="items-end">
        <Text className="text-sm font-bold text-text">
          {myBooking?.passengerName ?? `${formatNumber(price)} AFN`}
        </Text>
        <Text className="text-2xs text-secText mt-0.5">
          {myBooking
            ? myBooking.status === "new"
              ? t("bookings.statusPending")
              : t("trip.ticketConfirmed")
            : t("trip.departsAt", { time: departLabel })}
        </Text>
      </View>
    </Card>
  );
}
