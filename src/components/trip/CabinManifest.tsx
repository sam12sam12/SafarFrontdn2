import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { CarCabin } from "@/components/passenger/CarCabin";
import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import type { Booking, Seat } from "@/lib/db/types";
import { cn } from "@/utils/cn";
import { colors } from "@/utils/theme";

type Props = {
  seats: Seat[];
  /** Live bookings for this trip — used to match a seat with its passenger. */
  bookings: Booking[];
  driverName?: string;
  /** Seats held by the booking currently open — marked with a dot. */
  activeSeats?: string[];
  /** Tapping a seat opens it: occupied seats reveal the passenger, free seats
   * open the add-passenger form. */
  onSeatPress?: (seat: Seat, booking?: Booking) => void;
  className?: string;
};

/**
 * Top-view cabin with the four seats laid out exactly like the passenger
 * seat-selection and driver manifest screens — same `CarCabin` shell, same
 * seat positions — but read from the agency's live booking list.
 */
export function CabinManifest({
  seats,
  bookings,
  driverName,
  activeSeats,
  onSeatPress,
  className,
}: Props) {
  const { t } = useTranslation();
  const byId = (id: string) => seats.find((seat) => seat.id === id);
  const bookingFor = (id: string) =>
    bookings.find(
      (booking) =>
        (booking.status === "confirmed" || booking.status === "new") &&
        booking.seats.includes(id),
    );
  const captain = driverName?.replace(/^Ustad\s+/, "");

  return (
    <CarCabin>
      <View
        style={{ position: "absolute", top: "19%", left: "12%", right: "12%", height: "29%" }}
        className={cn("flex-row justify-between", className)}
      >
        <View
          style={{ width: "42%" }}
          className="rounded-md bg-elevated border border-secBorder items-center justify-center"
        >
          <Icon name="grid-view" size={20} color={colors.muted} />
          <Text className="text-xs font-semibold text-secText mt-2" numberOfLines={1}>
            {captain ?? t("owner.noDriverYet")}
          </Text>
          <Text className="text-2xs text-muted mt-0.5">{t("seats.chauffeur")}</Text>
        </View>

        <View style={{ width: "42%" }}>
          <OwnerSeat
            seat={byId("01")}
            booking={bookingFor("01")}
            active={activeSeats?.includes("01")}
            onPress={onSeatPress}
          />
        </View>
      </View>

      <View
        style={{ position: "absolute", bottom: "6%", left: "6%", right: "6%", height: "30%" }}
        className="flex-row gap-2"
      >
        {["02", "03", "04"].map((id) => (
          <OwnerSeat
            key={id}
            seat={byId(id)}
            booking={bookingFor(id)}
            active={activeSeats?.includes(id)}
            onPress={onSeatPress}
          />
        ))}
      </View>
    </CarCabin>
  );
}

/**
 * Three states only, same palette as the passenger seat-selection screen's
 * own `CabinSeat`: open (card/border, primary icon), this booking's seat
 * (solid primary, same as "selected" there), or held by someone else
 * (neutral disable/muted — a seat can't be held without paying, so there is
 * no separate "confirmed but unpaid" color to track).
 */
function OwnerSeat({
  seat,
  booking,
  active,
  onPress,
}: {
  seat?: Seat;
  booking?: Booking;
  active?: boolean;
  onPress?: (seat: Seat, booking?: Booking) => void;
}) {
  const { t } = useTranslation();
  if (!seat) return <View className="flex-1" />;

  const reserved = Boolean(booking) && !active;

  return (
    <View className="flex-1">
      <Ripple
        onPress={onPress ? () => onPress(seat, booking) : undefined}
        disabled={!onPress}
        accessibilityLabel={
          booking
            ? t("owner.seatLabel", { seats: seat.id }) + " · " + booking.passengerName
            : t("owner.seatPlain", { seat: seat.id })
        }
        className={cn(
          "w-full h-full rounded-md border items-center justify-center px-1 py-1.5",
          active
            ? "bg-primary border-primary"
            : reserved
              ? "bg-disable border-secBorder"
              : "bg-card border-border",
        )}
      >
        <Text
          className={cn(
            "text-2xs font-bold uppercase tracking-[0.4px]",
            active ? "text-onPrimary/80" : reserved ? "text-muted" : "text-secText",
          )}
          numberOfLines={1}
        >
          {t("driver.seat", { seat: seat.id })}
        </Text>

        <Icon
          name={booking ? "person" : "airline-seat-recline-normal"}
          size={16}
          color={active ? colors.onPrimary : reserved ? colors.muted : colors.primary}
        />

        <Text
          className={cn(
            "text-2xs font-semibold mt-0.5 text-center",
            active ? "text-onPrimary" : reserved ? "text-muted" : "text-text",
          )}
          numberOfLines={1}
        >
          {booking?.passengerName.split(" ")[0] ?? t("owner.seatOpenShort")}
        </Text>

        {reserved ? null : (
          <Text
            className={cn("text-2xs mt-0.5", active ? "text-onPrimary/80" : "text-secText")}
            numberOfLines={1}
          >
            {active ? t("owner.thisBooking") : `${seat.price.toLocaleString("en-US")} AFN`}
          </Text>
        )}
      </Ripple>
    </View>
  );
}
