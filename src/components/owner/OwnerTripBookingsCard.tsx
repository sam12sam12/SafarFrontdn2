import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

import type { Booking, Trip, TripDriver } from "@/lib/api/types";
import { formatRelativeDayWithDate } from "@/lib/dates";
import { colors } from "@/utils/theme";
import { Avatar } from "../ui/Avatar";
import { Badge } from "../ui/Badge";
import { Card } from "../ui/Card";
import { OwnerBookingRow } from "./OwnerBookingRow";
import { Icon } from "../ui/Icon";
import { RouteStrip } from "../ui/RouteStrip";

type Props = {
  trip: Trip;
  driver?: TripDriver;
  bookings: Booking[];
  /** Trip-wide totals, so a search/filter never changes the card's load. */
  bookedSeats?: number;
  tripRevenue?: number;
  busy?: boolean;
  onOpenBooking: (booking: Booking) => void;
  onAccept: (booking: Booking) => void;
  onDecline: (booking: Booking) => void;
};

/** A car holds four seats — the card shows the four passengers on board. */
const VISIBLE_ROWS = 4;

/**
 * One departure with everyone on board. The top is the same trip identity the
 * trips board uses (driver, route strip, car); below it the passengers are laid
 * out as a manifest — a mini cabin on the left, the customer on the right.
 */
export function OwnerTripBookingsCard({
  trip,
  driver: driverProp,
  bookings,
  bookedSeats: bookedSeatsProp,
  tripRevenue: tripRevenueProp,
  busy,
  onOpenBooking,
  onAccept,
  onDecline,
}: Props) {
  const { t, i18n } = useTranslation();
  const driver = driverProp ?? trip.driver;
  const vip = trip.service === "vip";
  const bookedSeats =
    bookedSeatsProp ?? new Set(bookings.flatMap((booking) => booking.seats)).size;
  const revenue =
    tripRevenueProp ??
    bookings
      .filter((booking) => booking.status !== "cancelled")
      .reduce((sum, booking) => sum + booking.amount, 0);
  const seatsOnCard = bookings.reduce((sum, booking) => sum + booking.seats.length, 0);

  // Pending requests come first so a fifth booking is never the one hidden.
  const sorted = [...bookings].sort((a, b) => {
    const pending = Number(b.status === "new") - Number(a.status === "new");
    return pending || (a.seats[0] ?? "").localeCompare(b.seats[0] ?? "");
  });
  const rows = sorted.slice(0, VISIBLE_ROWS);
  const hidden = sorted.length - rows.length;
  const firstHidden = sorted[VISIBLE_ROWS];

  return (
    <Card className="p-0 overflow-hidden">
      {/* Trip identity — tapping it opens this trip's top booking, same as a
          booking row. The Bookings tab never links to the trip screen; that
          lives in the Trips tab. */}
      <Pressable
        onPress={() => onOpenBooking(rows[0])}
        accessibilityLabel={`${trip.code} ${trip.from} ${trip.to}`}
        className="p-4 pb-3"
        style={({ pressed }) => (pressed ? { opacity: 0.95 } : undefined)}
      >
        <View className="flex-row items-center gap-3">
          <Avatar initials={driver?.initials ?? "—"} photo={driver?.photo} size="md" />
          <View className="flex-1">
            <View className="flex-row items-center gap-1.5">
              <Text className="text-md font-bold text-text" numberOfLines={1}>
                {driver?.name ?? t("owner.noDriverAssigned")}
              </Text>
              {driver ? <Icon name="verified" size={14} color={colors.primary} /> : null}
            </View>
            {driver ? (
              <View className="flex-row items-center gap-1 mt-0.5">
                <Icon name="star" size={12} color={colors.warning} />
                <Text className="text-sm font-semibold text-text">
                  {driver.rating.toFixed(1)}
                </Text>
                <Text className="text-sm text-secText" numberOfLines={1}>
                  · {driver.vehicleModel.replace(/\s+\d{4}$/, "")} · {driver.plate}
                </Text>
              </View>
            ) : (
              <Text className="text-sm text-secText mt-0.5" numberOfLines={1}>
                {trip.vehiclePlate !== "—" ? trip.vehiclePlate : t("owner.assignDriverCta")}
              </Text>
            )}
          </View>
          <Badge
            label={vip ? t("driver.vipFamily") : t("driver.shared")}
            tone={vip ? "violet" : "blue"}
            compact
          />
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

        <View className="flex-row items-center justify-between gap-2 mt-3">
          <View className="flex-row items-center gap-1.5">
            <Badge
              label={t("owner.seatsBookedOf", { booked: bookedSeats, total: trip.seatsTotal })}
              tone="blue"
              icon="groups"
              compact
            />
            <Badge
              label={`${revenue.toLocaleString("en-US")} ${t("common.afn")}`}
              tone="slate"
              icon="payments"
              compact
            />
          </View>
          <View className="flex-row items-center gap-1">
            <Text className="text-sm font-semibold text-primary">{t("owner.bookingDetailsTitle")}</Text>
            <Icon name="chevron-right" size={18} color={colors.primary} />
          </View>
        </View>
      </Pressable>

      {/* Manifest — cabin on the left, customer on the right */}
      <View className="px-4 pb-1">
        <View className="flex-row items-center justify-between pb-2">
          <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted">
            {t("owner.passengers")}
          </Text>
          <Text className="text-2xs font-semibold text-muted">
            {[
              t("owner.bookingCount", { count: bookings.length }),
              seatsOnCard > bookings.length
                ? t("owner.seatCountLabel", { count: seatsOnCard })
                : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </Text>
        </View>

        {rows.map((booking) => (
          <OwnerBookingRow
            key={booking.id}
            booking={booking}
            busy={busy}
            onOpen={() => onOpenBooking(booking)}
            onAccept={() => onAccept(booking)}
            onDecline={() => onDecline(booking)}
          />
        ))}

        {hidden > 0 && firstHidden ? (
          <Pressable
            onPress={() => onOpenBooking(firstHidden)}
            accessibilityLabel={t("owner.moreBookings", { count: hidden })}
            className="flex-row items-center justify-between border-t border-secBorder py-2.5"
            style={({ pressed }) => (pressed ? { opacity: 0.92 } : undefined)}
          >
            <Text className="text-sm font-semibold text-primary">
              {t("owner.moreBookings", { count: hidden })}
            </Text>
            <Icon name="chevron-right" size={16} color={colors.primary} />
          </Pressable>
        ) : null}
      </View>
    </Card>
  );
}
