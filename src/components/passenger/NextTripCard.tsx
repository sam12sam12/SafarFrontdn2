import { LinearGradient } from "expo-linear-gradient";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { useCSSVariable } from "uniwind";

import type { Booking, Trip, TripDriver } from "@/lib/api/types";
import { daysUntil, formatTripDate, isPastDay } from "@/lib/dates";
import { to24Hour } from "@/lib/format";
import { cn } from "@/utils/cn";
import { Avatar } from "../ui/Avatar";
import { Icon } from "../ui/Icon";
import { Ripple } from "../ui/Ripple";

type Props = {
  booking: Booking;
  trip: Trip;
  driver?: TripDriver;
  /** Only one active booking — the next departure — wears the coloured
   * highlight. Everything else stays a neutral card. */
  featured?: boolean;
  onPress: () => void;
};

/** One active booking. The next upcoming departure is the single coloured
 * card; later requests reuse the same information on a quiet surface so the
 * list has one obvious focus instead of a wall of gradients. */
export function NextTripCard({ booking, trip, driver: driverProp, featured = false, onPress }: Props) {
  const { t, i18n } = useTranslation();
  // The roster is optional: the trip payload already carries its captain.
  const driver = driverProp ?? trip.driver;
  const [onPrimary, brandFrom, brandMid, brandTo] = useCSSVariable([
    "--color-onPrimary",
    "--color-brandFrom",
    "--color-brandMid",
    "--color-brandTo",
  ]) as string[];

  const departsIn = daysUntil(trip.date);
  const past = isPastDay(trip.date);
  const pending = booking.status === "new";
  const paid = booking.paymentStatus === "paid";
  const statusLabel = pending
    ? t("bookings.statusPending")
    : paid
      ? t("bookings.confirmedPaid")
      : t("bookings.confirmedDue");
  const statusIcon = pending ? "schedule" : paid ? "check-circle" : "payments";
  const statusColor = pending ? "#F59E0B" : paid ? "#10B981" : "#F59E0B";
  const seatText =
    booking.seats.length > 1
      ? booking.seats.join(", ")
      : t("bookings.seatLabel", { seat: booking.seats[0] ?? "—" });

  const text = featured ? "text-onPrimary" : "text-text";
  const softText = featured ? "text-onPrimary/70" : "text-secText";
  const faintText = featured ? "text-onPrimary/60" : "text-muted";
  const labelText = featured ? "text-onPrimary/60" : "text-muted";
  const rule = featured ? "bg-card/20" : "bg-border";
  const subBox = featured ? "bg-card/10 border-card/15" : "bg-elevated border-secBorder";
  const identity = featured ? "bg-primaryDark/40 border-card/10" : "bg-elevated border-border";
  const eyebrow = featured ? "bg-card/15 border-card/20" : "bg-elevated border-secBorder";
  const statusPill = featured ? "bg-card" : "bg-elevated border border-secBorder";

  const body = (
    <>
      {featured ? (
        <View className="absolute -right-7 bottom-8 opacity-10">
          <Icon name="directions-car" size={190} color="#FFFFFF" />
        </View>
      ) : null}

      <View className="flex-row items-center justify-between">
        <View
          className={cn(
            "flex-row items-center gap-1.5 rounded-full border px-2.5 py-1",
            eyebrow,
          )}
        >
          <View className={cn("w-1.5 h-1.5 rounded-full", featured ? "bg-success" : "bg-muted")} />
          <Text
            className={cn(
              "text-2xs font-bold uppercase tracking-[0.9px]",
              featured ? "text-onPrimary" : "text-secText",
            )}
          >
            {past
              ? t("bookings.departurePassed")
              : featured
                ? t("bookings.nextTrip")
                : t("bookings.upcoming")}
          </Text>
        </View>
        <View className={cn("flex-row items-center gap-1 rounded-full px-2.5 py-1", statusPill)}>
          <Icon name={statusIcon} size={11} color={statusColor} />
          <Text className="text-2xs font-bold text-text">{statusLabel}</Text>
        </View>
      </View>

      <View className="flex-row items-start justify-between mt-4">
        <View className="flex-1">
          <View className="flex-row items-baseline gap-1">
            <Text className={cn("text-2xl font-bold", text)}>{trip.departTime}</Text>
            <Text className={cn("text-xs font-semibold", softText)}>{trip.departPeriod}</Text>
          </View>
          <View className="flex-row items-center gap-1 mt-0.5">
            <Text className={cn("text-md font-bold shrink", text)} numberOfLines={1}>
              {t(`common.${trip.from.toLowerCase()}`)}
            </Text>
            <Icon name="arrow-forward" size={13} color={featured ? onPrimary : undefined} />
          </View>
        </View>

        <View className="items-center px-2 pt-1">
          <Text className={cn("text-2xs mb-1", softText)}>{trip.duration}</Text>
          <View className="flex-row items-center">
            <View className={cn("w-1.5 h-1.5 rounded-full", featured ? "bg-onPrimary" : "bg-muted")} />
            <View className={cn("w-9 h-0.5", featured ? "bg-onPrimary/40" : "bg-border")} />
            <Icon name="directions-car" size={12} color={featured ? onPrimary : undefined} />
            <View className={cn("w-9 h-0.5", featured ? "bg-onPrimary/40" : "bg-border")} />
            <View className={cn("w-1.5 h-1.5 rounded-full", featured ? "bg-onPrimary" : "bg-muted")} />
          </View>
          <Text className={cn("text-2xs font-semibold mt-1", softText)} numberOfLines={1}>
            {formatTripDate(trip.date, i18n.language)}
          </Text>
        </View>

        <View className="flex-1 items-end">
          <Text className={cn("text-2xl font-bold", text)}>
            {to24Hour(trip.arriveTime, trip.arrivePeriod)}
          </Text>
          <Text className={cn("text-md font-bold mt-0.5", text)}>
            {t(`common.${trip.to.toLowerCase()}`)}
          </Text>
        </View>
      </View>

      <View className="flex-row gap-2 mt-4">
        <View className={cn("flex-1 rounded-md border px-2.5 py-2", subBox)}>
          <Text className={cn("text-2xs font-semibold uppercase tracking-[0.8px]", faintText)}>
            {t("driver.boarding")}
          </Text>
          <Text className={cn("text-base-lg font-bold mt-1", text)} numberOfLines={1}>
            {trip.gate ? t("bookings.gate", { gate: trip.gate }) : "—"}
          </Text>
        </View>
        <View className={cn("flex-1 rounded-md border px-2.5 py-2", subBox)}>
          <Text className={cn("text-2xs font-semibold uppercase tracking-[0.8px]", faintText)}>
            {t("common.seat")}
          </Text>
          <Text className={cn("text-base-lg font-bold mt-1", text)} numberOfLines={1}>
            {seatText}
          </Text>
        </View>
        <View className={cn("flex-1 rounded-md border px-2.5 py-2", subBox)}>
          <Text className={cn("text-2xs font-semibold uppercase tracking-[0.8px]", faintText)}>
            {t("bookings.departsLabel")}
          </Text>
          <Text className={cn("text-base-lg font-bold mt-1", text)} numberOfLines={1}>
            {past ? t("bookings.departurePassed") : t("bookings.inDays", { count: departsIn })}
          </Text>
        </View>
      </View>

      <View className={cn("flex-row items-center gap-2.5 rounded-md border px-2.5 py-2.5 mt-2", identity)}>
        <Avatar initials={driver?.initials ?? "?"} photo={driver?.photo} size="sm" verified={Boolean(driver)} />
        <View className="flex-1">
          <Text className={cn("text-sm font-bold", text)} numberOfLines={1}>
            {driver?.name ?? t("common.highwayCaptain")}
          </Text>
          <Text className={cn("text-2xs mt-0.5", softText)} numberOfLines={1}>
            {driver?.vehicleModel ? `${driver.vehicleModel} • ${trip.vehiclePlate}` : trip.vehiclePlate}
          </Text>
        </View>
      </View>

      <View className={cn("h-px my-3", rule)} />

      <View className="flex-row items-center justify-between">
        <View>
          <Text className={cn("text-2xs uppercase tracking-[0.9px]", labelText)}>
            {t("bookings.bookingId")}
          </Text>
          <Text className={cn("text-sm font-semibold mt-0.5", text)}>{booking.code}</Text>
        </View>
        <View className="items-end">
          <Text className={cn("text-2xs uppercase tracking-[0.9px]", labelText)}>
            {paid ? t("bookings.totalPaid") : t("bookings.totalFare")}
          </Text>
          <View className="flex-row items-baseline gap-1 mt-0.5">
            <Text className={cn("text-md font-bold", text)}>
              {booking.amount.toLocaleString("en-US")}
            </Text>
            <Text className={cn("text-2xs font-semibold", softText)}>{t("common.afn")}</Text>
          </View>
        </View>
      </View>
    </>
  );

  return (
    <Ripple
      onPress={onPress}
      accessibilityLabel={`${t("common.tripDetails")} ${booking.code}`}
      className="rounded-xl"
      style={{ borderRadius: 20 }}
    >
      {featured ? (
        <LinearGradient
          colors={[brandFrom, brandMid, brandTo]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className="p-4"
        >
          {body}
        </LinearGradient>
      ) : (
        <View className="rounded-xl border border-border bg-card p-4">{body}</View>
      )}
    </Ripple>
  );
}
