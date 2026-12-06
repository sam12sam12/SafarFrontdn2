import { LinearGradient } from "expo-linear-gradient";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { useCSSVariable } from "uniwind";

import type { Trip, TripDriver } from "@/lib/api/types";
import { formatRelativeDayWithDate } from "@/lib/dates";
import { cn } from "@/utils/cn";
import { colors } from "@/utils/theme";
import { AppButton } from "../ui/AppButton";
import { Avatar } from "../ui/Avatar";
import { Badge } from "../ui/Badge";
import { Card } from "../ui/Card";
import { Icon, type IconName } from "../ui/Icon";
import { Ripple } from "../ui/Ripple";
import { RouteStrip } from "../ui/RouteStrip";

type TripCardVariant = "passenger" | "driver" | "owner";

type Props = {
  trip: Trip;
  driver?: TripDriver;
  /** same card everywhere; only the footer action changes with the role */
  variant?: TripCardVariant;
  seatsAvailable?: number;
  onPress?: () => void;
  /** footer pill — manifest / manage; passengers always open the trip */
  onAction?: () => void;
  /** paints the same card on the brand gradient (owner's next departure) */
  featured?: boolean;
  /** drops the fare / status / action row — for a card that is the screen */
  showFooter?: boolean;
  /** makes only the driver row pressable (trip details → captain profile) */
  onDriverPress?: () => void;
  className?: string;
};

export function TripCard({
  trip,
  driver,
  variant = "passenger",
  seatsAvailable,
  onPress,
  onAction,
  featured,
  showFooter = true,
  onDriverPress,
  className,
}: Props) {
  const { t, i18n } = useTranslation();
  const freeSeats = seatsAvailable ?? Math.max(0, trip.seatsTotal - trip.seatsBooked);
  const vip = trip.service === "vip";
  const from = t(`common.${trip.from.toLowerCase()}`);
  const to = t(`common.${trip.to.toLowerCase()}`);
  // The API embeds the captain on every trip, so a card names them even before
  // (or without) the separate roster request — the roster wins when it arrives
  // because it carries the fuller record.
  const captain = driver ?? trip.driver;
  const vehicleModel = (captain?.vehicleModel ?? "—").replace(/\s+\d{4}$/, "");
  const plate = captain?.plate ?? trip.vehiclePlate;
  const action = onAction ?? onPress;

  const [onPrimary, brandFrom, brandMid, brandTo] = useCSSVariable([
    "--color-onPrimary",
    "--color-brandFrom",
    "--color-brandMid",
    "--color-brandTo",
  ]) as string[];

  const text = featured ? "text-onPrimary" : "text-text";
  const softText = featured ? "text-onPrimary/70" : "text-secText";

  // localized weekday + day + month, with Today / Tomorrow short-circuited
  const dateText = formatRelativeDayWithDate(trip.date, i18n.language);

  // Seats-remaining reads the same everywhere now — a soft-red pill like the
  // passenger home card — with on-road / boarding / sold-out as the exceptions.
  const statusLine =
    trip.status === "on-road"
      ? { label: t("owner.statusOnRoad"), tone: "text-success", icon: "navigation" as const }
      : trip.status === "boarding"
        ? { label: t("trip.boardingNow"), tone: "text-success", icon: "sensor-occupied" as const }
        : freeSeats <= 0
          ? { label: t("common.soldOut"), tone: "text-muted", icon: "block" as const }
          : {
              label:
                variant === "passenger"
                  ? t("trip.seatsAvailable", { count: freeSeats })
                  : t("trip.seatsEmpty", { count: freeSeats }),
              tone: "text-error",
              icon: "airline-seat-recline-normal" as const,
            };

  const statusColor =
    trip.status === "on-road" || trip.status === "boarding"
      ? colors.success
      : freeSeats <= 0
        ? colors.muted
        : colors.error;

  const statusBg =
    trip.status === "on-road" || trip.status === "boarding"
      ? "bg-successSoft"
      : freeSeats <= 0
        ? "bg-disable"
        : "bg-errorSoft";

  // Every role's footer opens the trip itself; the seat picker lives on the
  // trip details screen for passengers, so a card never jumps into booking.
  const actionLabel = variant === "owner" ? t("trip.manage") : t("trip.viewTrip");

  const driverRow = (
    <>
      {/* driver — name + rating on the left, service badge on the far right */}
      <View className="flex-row items-center gap-3">
        <Avatar initials={captain?.initials ?? "—"} photo={captain?.photo} size="md" />
        <View className="flex-1">
          <View className="flex-row items-center gap-1.5">
            <Text className={cn("text-md font-bold", text)} numberOfLines={1}>
              {captain?.name ?? t("owner.noDriverAssigned")}
            </Text>
            {captain ? (
              <Icon name="verified" size={14} color={featured ? onPrimary : colors.primary} />
            ) : null}
          </View>
          {captain ? (
            <View className="flex-row items-center gap-1 mt-0.5">
              <Icon name="star" size={12} color={featured ? onPrimary : colors.warning} />
              <Text className={cn("text-sm font-semibold", text)}>{captain.rating.toFixed(1)}</Text>
              <Text className={cn("text-sm", softText)} numberOfLines={1}>
                · {t("trip.tripsCount", { count: captain.totalTrips })}
              </Text>
            </View>
          ) : (
            <Text className={cn("text-sm mt-0.5", softText)} numberOfLines={1}>
              {t("trip.plate", { plate: trip.vehiclePlate })}
            </Text>
          )}
        </View>
        <Badge
          label={vip ? t("driver.vipFamily") : t("driver.shared")}
          tone={vip ? "violet" : "blue"}
          compact
        />
      </View>
    </>
  );

  const body = (
    <>
      {onDriverPress ? (
        <Ripple onPress={onDriverPress} accessibilityLabel={captain?.name} className="rounded-base">
          {driverRow}
        </Ripple>
      ) : (
        driverRow
      )}

      <RouteStrip
        className="mt-3"
        variant={featured ? "glass" : "default"}
        fromCity={from}
        toCity={to}
        departTime={trip.departTime}
        departPeriod={trip.departPeriod}
        arriveTime={trip.arriveTime}
        arrivePeriod={trip.arrivePeriod}
        duration={trip.duration}
        dateText={dateText}
      />

      {/* car */}
      <View className="flex-row items-center gap-2.5 mt-3">
        <View
          className={cn(
            "w-9 h-9 rounded-base items-center justify-center",
            featured ? "bg-card/15 border border-card/20" : "bg-primarySoft",
          )}
        >
          <Icon name="directions-car" size={18} color={featured ? onPrimary : colors.primary} />
        </View>
        <View className="flex-1">
          <Text className={cn("text-base-lg font-bold", text)}>{vehicleModel}</Text>
          <Text className={cn("text-sm", softText)}>{t("trip.plate", { plate })}</Text>
        </View>
        <View className="flex-row items-center gap-1.5">
          {featured ? (
            <>
              <GlassChip label={t("common.ac")} icon="ac-unit" />
              <GlassChip label={t("common.bags")} icon="luggage" />
            </>
          ) : (
            <>
              <Badge label={t("common.ac")} tone="slate" icon="ac-unit" compact />
              <Badge label={t("common.bags")} tone="slate" icon="luggage" compact />
            </>
          )}
        </View>
      </View>

      {/* fare + free seats, same row in every role */}
      {showFooter ? (
      <View className="flex-row items-end justify-between gap-2 mt-3.5">
        <View>
          <View className="flex-row items-baseline gap-1">
            <Text className={cn("text-2xl font-bold", text)}>
              {trip.price.toLocaleString("en-US")}
            </Text>
            <Text className={cn("text-sm font-semibold", softText)}>{t("common.afn")}</Text>
          </View>
          <View
            className={cn("flex-row items-center gap-1 mt-1 self-start rounded-full px-2 py-1", statusBg)}
          >
            <Icon name={statusLine.icon} size={12} color={statusColor} />
            <Text className={cn("text-xs font-bold", statusLine.tone)}>{statusLine.label}</Text>
          </View>
        </View>

        <AppButton
          label={actionLabel}
          onPress={action}
          variant={featured ? "white" : "primary"}
          size="sm"
          pill
          icon="chevron-right"
        />
      </View>
      ) : null}
    </>
  );

  if (featured) {
    const surface = (
      <LinearGradient
        colors={[brandFrom, brandMid, brandTo]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        className="p-4"
      >
        {body}
      </LinearGradient>
    );
    if (!onPress) return <View style={{ borderRadius: 20, overflow: "hidden" }}>{surface}</View>;
    return (
      <Ripple
        onPress={onPress}
        accessibilityLabel={`${trip.code} ${from} ${to}`}
        className="rounded-xl"
        style={{ borderRadius: 20 }}
      >
        {surface}
      </Ripple>
    );
  }

  return (
    <Card className={cn("p-0 overflow-hidden", className)}>
      <Ripple onPress={onPress} accessibilityLabel={`${trip.code} ${from} ${to}`} className="p-4">
        {body}
      </Ripple>
    </Card>
  );
}

/** A quiet translucent chip that stays legible on the brand gradient. */
function GlassChip({ label, icon }: { label: string; icon: IconName }) {
  return (
    <View className="flex-row items-center gap-1 rounded-full border border-card/20 bg-card/15 px-2 py-1">
      <Icon name={icon} size={11} color="#FFFFFF" />
      <Text className="text-2xs font-semibold text-onPrimary" numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}
