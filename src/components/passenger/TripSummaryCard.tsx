import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import type { Trip, TripDriver } from "@/lib/api/types";
import { formatRelativeDayWithDate } from "@/lib/dates";
import { cn } from "@/utils/cn";
import { colors } from "@/utils/theme";
import { Avatar } from "../ui/Avatar";
import { Badge } from "../ui/Badge";
import { Card } from "../ui/Card";
import { Icon } from "../ui/Icon";
import { Rating } from "../ui/Rating";
import { Ripple } from "../ui/Ripple";
import { RouteStrip } from "../ui/RouteStrip";

type Props = {
  trip: Trip;
  driver?: TripDriver;
  className?: string;
  /** Opens the trip; a card without it stays a plain summary (checkout). */
  onPress?: () => void;
  onPressLabel?: string;
};

export function TripSummaryCard({
  trip,
  driver: driverProp,
  className,
  onPress,
  onPressLabel,
}: Props) {
  const { t, i18n } = useTranslation();
  const driver = driverProp ?? trip.driver;

  const content = (
    <>
      <View className="flex-row items-center gap-3">
        <Avatar initials={driver?.initials ?? "?"} photo={driver?.photo} size="md" verified={Boolean(driver)} />
        <View className="flex-1">
          <View className="flex-row items-center gap-1.5">
            <Text className="text-md font-bold text-text" numberOfLines={1}>
              {driver?.name ?? t("common.highwayCaptain")}
            </Text>
            {driver ? <Icon name="verified" size={14} color={colors.primary} /> : null}
          </View>
          {driver?.rating ? (
            <Rating
              value={driver.rating}
              count={`(${t("trip.tripsCount", { count: driver.totalTrips })})`}
              className="mt-1"
            />
          ) : (
            <Text className="text-sm text-secText mt-1">{t("confirmed.driverPending")}</Text>
          )}
        </View>
        {onPress ? <Icon name="chevron-right" size={18} color={colors.muted} /> : null}
      </View>

      <RouteStrip
        className="mt-3"
        fromCity={t(`common.${trip.from.toLowerCase()}`)}
        toCity={t(`common.${trip.to.toLowerCase()}`)}
        departTime={trip.departTime}
        departPeriod={trip.departPeriod}
        arriveTime={trip.arriveTime}
        arrivePeriod={trip.arrivePeriod}
        duration={trip.duration}
        dateText={formatRelativeDayWithDate(trip.date, i18n.language)}
      />

      <View className="flex-row items-center justify-between mt-3">
        <View className="flex-row items-center gap-2">
          <View className="w-9 h-9 rounded-base bg-primarySoft items-center justify-center">
            <Icon name="directions-car" size={18} color={colors.primary} />
          </View>
          <View>
            <Text className="text-base font-bold text-text">
              {driver?.vehicleModel ?? t("common.vehiclePending")}
            </Text>
            <Text className="text-sm text-secText">
              {t("trip.plate", { plate: trip.vehiclePlate })}
            </Text>
          </View>
        </View>
        <View className="flex-row items-center gap-1.5">
          <Badge label={t("common.ac")} tone="slate" icon="ac-unit" compact />
          <Badge label={t("common.bags")} tone="slate" icon="luggage" compact />
        </View>
      </View>
    </>
  );

  if (!onPress) return <Card className={className}>{content}</Card>;

  return (
    <Card className={cn("p-0 overflow-hidden", className)}>
      <Ripple
        onPress={onPress}
        accessibilityLabel={onPressLabel ?? t("trip.viewTrip")}
        className="p-4"
      >
        {content}
      </Ripple>
    </Card>
  );
}
