import { LinearGradient } from "expo-linear-gradient";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { useCSSVariable } from "uniwind";

import { MiniCabin } from "@/components/trip/MiniCabin";
import type { Booking, Trip, TripDriver } from "@/lib/api/types";
import { formatRelativeDayWithDate } from "@/lib/dates";
import { cn } from "@/utils/cn";
import { colors } from "@/utils/theme";
import { Avatar } from "../ui/Avatar";
import { Badge, type BadgeTone } from "../ui/Badge";
import { Card } from "../ui/Card";
import { Icon, type IconName } from "../ui/Icon";
import { Ripple } from "../ui/Ripple";
import { RouteStrip } from "../ui/RouteStrip";

type Props = {
  booking: Booking;
  trip: Trip;
  driver?: TripDriver;
  /** Only the soonest departure wears the brand gradient. */
  featured?: boolean;
  onPress: () => void;
};

/**
 * The owner bookings card, seen from the passenger's side. The top is the same
 * trip identity the desk's board uses; the manifest below holds this
 * passenger's one booking instead of the whole car — their seat, name and
 * phone. Pending, confirmed, completed and cancelled bookings all use this one
 * shape; only the status chip changes.
 */
export function PassengerTripBookingCard({
  booking,
  trip,
  driver: driverProp,
  featured,
  onPress,
}: Props) {
  const { t, i18n } = useTranslation();
  const driver = driverProp ?? trip.driver;
  const vip = trip.service === "vip";
  const paid = booking.paymentStatus === "paid";
  const pending = booking.status === "new";
  const completed = booking.status === "completed";
  const rejected = booking.status === "rejected";
  const cancelled = booking.status === "cancelled";
  const inactive = rejected || cancelled;
  const first = booking.seats[0];
  const last = booking.seats[booking.seats.length - 1];
  const seatText = booking.seats.length > 1 ? `${first}–${last}` : first;

  const [onPrimary, brandFrom, brandMid, brandTo] = useCSSVariable([
    "--color-onPrimary",
    "--color-brandFrom",
    "--color-brandMid",
    "--color-brandTo",
  ]) as string[];

  const status: { label: string; tone: BadgeTone; icon: IconName } = pending
    ? { label: t("bookings.waitingShort"), tone: "amber", icon: "schedule" }
    : completed
      ? { label: t("bookings.tabCompleted"), tone: "blue", icon: "check-circle" }
      : rejected
        ? { label: t("bookings.statusRejected"), tone: "red", icon: "block" }
        : cancelled
          ? { label: t("bookings.tabCancelled"), tone: "red", icon: "cancel" }
          : { label: t("bookings.statusAccepted"), tone: "green", icon: "check-circle" };

  const paymentLine = inactive
    ? booking.refundStatus === "refunded"
      ? t("bookings.refunded", {
          amount: `${booking.amount.toLocaleString("en-US")} ${t("common.afn")}`,
        })
      : t("bookings.noCharge")
    : paid
      ? t("common.paid")
      : t("common.due");

  const text = featured ? "text-onPrimary" : "text-text";
  const softText = featured ? "text-onPrimary/70" : "text-secText";
  const rule = featured ? "bg-card/20" : "bg-secBorder";

  const body = (
    <>
      <View className="flex-row items-center gap-3">
        <Avatar initials={driver?.initials ?? "—"} photo={driver?.photo} size="md" />
        <View className="flex-1">
          <View className="flex-row items-center gap-1.5">
            <Text className={cn("text-md font-bold", text)} numberOfLines={1}>
              {driver?.name ?? t("owner.noDriverAssigned")}
            </Text>
            {driver ? <Icon name="verified" size={14} color={featured ? onPrimary : colors.primary} /> : null}
          </View>
          {driver ? (
            <View className="flex-row items-center gap-1 mt-0.5">
              <Icon name="star" size={12} color={featured ? onPrimary : colors.warning} />
              <Text className={cn("text-sm font-semibold", text)}>{driver.rating.toFixed(1)}</Text>
              <Text className={cn("text-sm", softText)} numberOfLines={1}>
                · {driver.vehicleModel.replace(/\s+\d{4}$/, "")} · {driver.plate}
              </Text>
            </View>
          ) : (
            <Text className={cn("text-sm mt-0.5", softText)} numberOfLines={1}>
              {trip.vehiclePlate !== "—" ? trip.vehiclePlate : t("owner.assignDriverCta")}
            </Text>
          )}
        </View>
        {/* Service type — same soft violet/blue chips as the trip details hero. */}
        <Badge
          label={vip ? t("driver.vipFamily") : t("driver.shared")}
          tone={vip ? "violet" : "blue"}
          compact
        />
      </View>

      <RouteStrip
        className="mt-3"
        variant={featured ? "glass" : "default"}
        fromCity={t(`common.${trip.from.toLowerCase()}`)}
        toCity={t(`common.${trip.to.toLowerCase()}`)}
        departTime={trip.departTime}
        departPeriod={trip.departPeriod}
        arriveTime={trip.arriveTime}
        arrivePeriod={trip.arrivePeriod}
        duration={trip.duration}
        dateText={formatRelativeDayWithDate(trip.date, i18n.language)}
      />

      <View className="flex-row items-center justify-between gap-2 mt-3">
        <View className="flex-1 flex-row flex-wrap items-center gap-1.5">
          {featured ? (
            <View className="flex-row items-center gap-1 rounded-full bg-card px-2 py-0.5">
              <Icon name="schedule" size={10} color={colors.primary} />
              <Text className="text-2xs font-bold text-primary" numberOfLines={1}>
                {t("bookings.nextTrip")}
              </Text>
            </View>
          ) : null}
          {featured ? (
            <>
              <GlassPill
                label={t("bookings.seatsOf", {
                  booked: booking.seats.length,
                  total: trip.seatsTotal,
                })}
                icon="groups"
              />
              <GlassPill
                label={`${booking.amount.toLocaleString("en-US")} ${t("common.afn")}`}
                icon="payments"
              />
            </>
          ) : (
            <>
              <Badge
                label={t("bookings.seatsOf", {
                  booked: booking.seats.length,
                  total: trip.seatsTotal,
                })}
                tone="blue"
                icon="groups"
                compact
              />
              <Badge
                label={`${booking.amount.toLocaleString("en-US")} ${t("common.afn")}`}
                tone="slate"
                icon="payments"
                compact
              />
            </>
          )}
        </View>
        <View className="flex-row items-center gap-1">
          <Text
            className={cn("text-sm font-semibold", featured ? "text-onPrimary" : "text-primary")}
          >
            {t("bookings.bookingDetails")}
          </Text>
          <Icon name="chevron-right" size={18} color={featured ? onPrimary : colors.primary} />
        </View>
      </View>

      <View className={cn("h-px my-3", rule)} />

      <View className="flex-row items-center justify-between pb-2">
        <Text
          className={cn(
            "text-2xs font-bold uppercase tracking-[1.2px]",
            featured ? "text-onPrimary/70" : "text-muted",
          )}
        >
          {t("bookings.yourBooking")}
        </Text>
        <Text
          className={cn("text-2xs font-semibold", featured ? "text-onPrimary/70" : "text-muted")}
          numberOfLines={1}
        >
          {[booking.code, t("owner.bookingCount", { count: booking.seats.length })]
            .filter(Boolean)
            .join(" · ")}
        </Text>
      </View>

      <View className="flex-row items-center gap-2">
        <View className="items-center">
          <View
            className={cn(
              featured && "rounded-md border border-card/15 bg-card/10 p-1",
            )}
          >
            <MiniCabin
              seats={booking.seats}
              width={44}
              variant={featured ? "glass" : "default"}
            />
          </View>
          <Text className={cn("text-[10px] font-bold mt-0.5", softText)}>{seatText}</Text>
        </View>

        <Avatar initials={booking.initials} size="sm" />

        <View className="flex-1">
          <Text className={cn("text-base-lg font-bold", text)} numberOfLines={1}>
            {booking.passengerName}
          </Text>
          <Text className={cn("text-sm mt-0.5", softText)} numberOfLines={1}>
            {booking.phone}
          </Text>
          <Text
            className={cn(
              "text-2xs mt-0.5",
              featured ? "text-onPrimary/80" : inactive ? "text-muted" : paid ? "text-success" : "text-warning",
            )}
            numberOfLines={1}
          >
            {paymentLine}
          </Text>
        </View>

        <View className="items-end gap-1">
          <Text className={cn("text-base-lg font-bold", text)}>
            {booking.amount.toLocaleString("en-US")}
          </Text>
          {featured ? (
            <View className="flex-row items-center gap-1 rounded-full bg-card px-2 py-0.5">
              <Icon name={status.icon} size={10} color={statusInk[status.tone]} />
              <Text className="text-2xs font-bold text-text" numberOfLines={1}>
                {status.label}
              </Text>
            </View>
          ) : (
            <Badge label={status.label} tone={status.tone} icon={status.icon} compact />
          )}
        </View>
      </View>
    </>
  );

  return (
    <Ripple
      onPress={onPress}
      accessibilityLabel={`${booking.code} ${trip.from} ${trip.to} ${status.label}`}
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
        <Card className="p-4">
          {body}
        </Card>
      )}
    </Ripple>
  );
}

const statusInk: Record<BadgeTone, string> = {
  blue: colors.primary,
  teal: colors.teal,
  green: colors.success,
  amber: colors.warning,
  red: colors.error,
  slate: colors.secText,
  violet: colors.violet,
  dark: colors.text,
};

/** A quiet translucent chip that stays legible on the brand gradient. */
function GlassPill({ label, icon }: { label: string; icon: IconName }) {
  return (
    <View className="flex-row items-center gap-1 rounded-full border border-card/20 bg-card/15 px-2 py-0.5">
      <Icon name={icon} size={10} color="#FFFFFF" />
      <Text className="text-2xs font-semibold text-onPrimary" numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}
