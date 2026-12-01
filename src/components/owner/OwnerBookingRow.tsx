import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

import { MiniCabin } from "@/components/trip/MiniCabin";
import type { Booking } from "@/lib/db/types";
import { cn } from "@/utils/cn";
import { AppButton } from "../ui/AppButton";
import { Avatar } from "../ui/Avatar";
import { Badge } from "../ui/Badge";

type Props = {
  booking: Booking;
  busy?: boolean;
  /** Marks the booking currently open on the details screen. */
  highlighted?: boolean;
  onOpen: () => void;
  onAccept: () => void;
  onDecline: () => void;
};

/** One passenger: mini cabin with their seat on the left, customer on the right. */
export function OwnerBookingRow({
  booking,
  busy,
  highlighted,
  onOpen,
  onAccept,
  onDecline,
}: Props) {
  const { t } = useTranslation();
  const paid = booking.paymentStatus === "paid";
  const cancelled = booking.status === "cancelled";
  const requested = booking.status === "new";
  const first = booking.seats[0];
  const last = booking.seats[booking.seats.length - 1];
  const seatText = booking.seats.length > 1 ? `${first}–${last}` : first;

  return (
    <View
      className={cn(
        "flex-row items-center gap-2 py-2.5 border-t border-secBorder",
        highlighted && "-mx-2 px-2 rounded-md bg-primarySoft border-t-transparent",
      )}
    >
      <Pressable
        onPress={highlighted ? undefined : onOpen}
        accessibilityLabel={`${booking.seats.join(", ")} ${booking.passengerName}`}
        className="flex-1 flex-row items-center gap-3"
        style={({ pressed }) => (pressed && !highlighted ? { opacity: 0.92 } : undefined)}
      >
        <View className="items-center">
          <MiniCabin seats={booking.seats} width={44} muted={cancelled} />
          <Text className="text-[10px] font-bold text-muted mt-0.5">{seatText}</Text>
        </View>

        <Avatar initials={booking.initials} size="sm" />

        <View className="flex-1">
          <Text
            className={cn(
              "text-base-lg font-bold",
              cancelled ? "text-muted line-through" : "text-text",
            )}
            numberOfLines={1}
          >
            {booking.passengerName}
          </Text>
          <Text className="text-sm text-secText mt-0.5" numberOfLines={1}>
            {booking.phone}
          </Text>
          <Text
            className={cn(
              "text-2xs mt-0.5",
              cancelled ? "text-muted" : paid ? "text-success" : "text-warning",
            )}
            numberOfLines={1}
          >
            {cancelled
              ? t("owner.refundDue")
              : paid
                ? t("owner.paidHesabpay")
                : t("owner.collectAtGate", { amount: booking.amount.toLocaleString("en-US") })}
          </Text>
        </View>
      </Pressable>

      <View className="items-end gap-1">
        <Text
          className={cn(
            "text-base-lg font-bold",
            cancelled ? "text-muted line-through" : "text-text",
          )}
        >
          {booking.amount.toLocaleString("en-US")}
        </Text>
        {requested ? (
          <View className="flex-row items-center gap-1.5">
            <AppButton
              label={t("owner.cancel")}
              onPress={onDecline}
              disabled={busy}
              variant="danger"
              size="xs"
              pill
            />
            <AppButton
              label={t("owner.acceptShort")}
              onPress={onAccept}
              disabled={busy}
              size="xs"
              pill
            />
          </View>
        ) : highlighted ? (
          <Badge label={t("owner.thisBooking")} tone="blue" compact />
        ) : (
          <View className="flex-row items-center gap-1">
            <Badge
              label={cancelled ? t("owner.tabCancelled") : t("owner.tabConfirmed")}
              tone={cancelled ? "red" : "green"}
              compact
            />
            <Text className="text-base-lg text-muted">›</Text>
          </View>
        )}
      </View>
    </View>
  );
}
