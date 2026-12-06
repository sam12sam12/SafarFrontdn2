import { LinearGradient } from "expo-linear-gradient";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { useCSSVariable } from "uniwind";

import type { Driver, Trip } from "@/lib/api/types";
import { formatRelativeDayWithDate } from "@/lib/dates";
import { colors } from "@/utils/theme";
import { Avatar } from "../ui/Avatar";
import { Icon } from "../ui/Icon";
import { Ripple } from "../ui/Ripple";

type Props = {
  trip: Trip;
  driver?: Driver;
  onPress: () => void;
};

/**
 * The owner's next departure, highlighted the same way the passenger app
 * highlights its next booking: primary gradient, route block, three tiles and
 * the crew row.
 */
export function OwnerNextTripCard({ trip, driver, onPress }: Props) {
  // Embedded by the API, so the highlighted card names the captain even if the
  // roster request has not landed yet.
  const captain = driver ?? trip.driver;
  const { t, i18n } = useTranslation();
  const [onPrimary, brandFrom, brandMid, brandTo] = useCSSVariable([
    "--color-onPrimary",
    "--color-brandFrom",
    "--color-brandMid",
    "--color-brandTo",
  ]) as string[];

  const from = t(`common.${trip.from.toLowerCase()}`);
  const to = t(`common.${trip.to.toLowerCase()}`);
  	const boarding = trip.boardingPoint.split("·")[1]?.trim() || trip.gate || "—";

  return (
    <Ripple
      onPress={onPress}
      accessibilityLabel={`${t("owner.nextDeparture")} ${trip.code}`}
      className="rounded-xl"
      style={{ borderRadius: 18 }}
    >
      <LinearGradient
        colors={[brandFrom, brandMid, brandTo]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ borderRadius: 18, padding: 15 }}
      >
        <View className="absolute -right-7 bottom-8 opacity-10">
          <Icon name="directions-car" size={180} color={onPrimary} />
        </View>

        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-1.5 rounded-full bg-card/15 border border-card/20 px-2.5 py-1">
            <View className="w-1.5 h-1.5 rounded-full bg-success" />
            <Text className="text-2xs font-bold uppercase tracking-[0.9px] text-onPrimary">
              {t("owner.nextDeparture")}
            </Text>
          </View>
          <View className="flex-row items-center gap-1 rounded-full bg-card px-2.5 py-1">
            <Icon name="event" size={11} color={colors.primary} />
            <Text className="text-2xs font-bold text-text">
              {formatRelativeDayWithDate(trip.date, i18n.language)}
            </Text>
          </View>
        </View>

        <View className="flex-row items-start justify-between mt-4">
          <View className="flex-1">
            <View className="flex-row items-baseline gap-1">
              <Text className="text-2xl font-bold text-onPrimary">{trip.departTime}</Text>
              <Text className="text-xs font-semibold text-onPrimary/70">{trip.departPeriod}</Text>
            </View>
            <View className="flex-row items-center gap-1 mt-0.5">
              <Text className="text-md font-bold text-onPrimary shrink" numberOfLines={1}>
                {from}
              </Text>
              <Icon name="arrow-forward" size={13} color={onPrimary} />
            </View>
          </View>

          <View className="items-center px-2 pt-1">
            <Text className="text-2xs text-onPrimary/70 mb-1">{trip.duration}</Text>
            <View className="flex-row items-center">
              <View className="w-1.5 h-1.5 rounded-full bg-onPrimary" />
              <View className="w-9 h-0.5 bg-onPrimary/40" />
              <Icon name="directions-car" size={12} color={onPrimary} />
              <View className="w-9 h-0.5 bg-onPrimary/40" />
              <View className="w-1.5 h-1.5 rounded-full bg-onPrimary" />
            </View>
          </View>

          <View className="flex-1 items-end">
            <View className="flex-row items-baseline gap-1">
              <Text className="text-2xl font-bold text-onPrimary">{trip.arriveTime}</Text>
              <Text className="text-xs font-semibold text-onPrimary/70">{trip.arrivePeriod}</Text>
            </View>
            <Text className="text-md font-bold text-onPrimary mt-0.5" numberOfLines={1}>
              {to}
            </Text>
          </View>
        </View>

        <View className="flex-row gap-2 mt-4">
          <View className="flex-1 rounded-md bg-card/10 border border-card/15 px-2.5 py-2">
            <Text className="text-2xs font-semibold uppercase tracking-[0.8px] text-onPrimary/60">
              {t("common.seats")}
            </Text>
            <Text className="text-base-lg font-bold text-onPrimary mt-1" numberOfLines={1}>
              {trip.seatsBooked}/{trip.seatsTotal}
            </Text>
          </View>
          <View className="flex-1 rounded-md bg-card/10 border border-card/15 px-2.5 py-2">
            <Text className="text-2xs font-semibold uppercase tracking-[0.8px] text-onPrimary/60">
              {t("driver.boarding")}
            </Text>
            <Text className="text-base-lg font-bold text-onPrimary mt-1" numberOfLines={1}>
              {boarding}
            </Text>
          </View>
          <View className="flex-1 rounded-md bg-card/10 border border-card/15 px-2.5 py-2">
            <Text className="text-2xs font-semibold uppercase tracking-[0.8px] text-onPrimary/60">
              {t("owner.pricePerSeat")}
            </Text>
            <Text className="text-base-lg font-bold text-onPrimary mt-1" numberOfLines={1}>
              {trip.price.toLocaleString("en-US")}
            </Text>
          </View>
        </View>

        <View className="flex-row items-center gap-2.5 rounded-md bg-primaryDark/40 border border-card/10 px-2.5 py-2.5 mt-2">
          <Avatar
            initials={captain?.initials ?? "—"}
            photo={captain?.photo}
            size="sm"
            verified={Boolean(captain)}
          />
          <View className="flex-1">
            <Text className="text-sm font-bold text-onPrimary" numberOfLines={1}>
              {captain?.name ?? t("owner.noDriverAssigned")}
            </Text>
            <Text className="text-2xs text-onPrimary/70 mt-0.5" numberOfLines={1}>
              			  {(captain?.vehicleModel ?? "—").replace(/\s+\d{4}$/, "")} •{" "}
			  {captain?.plate ?? trip.vehiclePlate}
            </Text>
          </View>
          <View className="flex-row items-center gap-1">
            <Text className="text-2xs font-semibold text-onPrimary/85">{t("trip.viewTrip")}</Text>
            <Icon name="chevron-right" size={16} color={onPrimary} />
          </View>
        </View>
      </LinearGradient>
    </Ripple>
  );
}
