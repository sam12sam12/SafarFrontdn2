import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { MiniCabin } from "@/components/trip/MiniCabin";
import type { Booking } from "@/lib/api/types";
import { cn } from "@/utils/cn";
import { AppButton } from "../ui/AppButton";
import { Avatar } from "../ui/Avatar";
import { Badge } from "../ui/Badge";
import { Ripple } from "../ui/Ripple";

type Props = {
  booking: Booking;
  busy?: boolean;
  /** omit when the whole surrounding card already opens the booking */
  onOpen?: () => void;
  onAccept: () => void;
  onDecline: () => void;
};

/** One passenger: mini cabin with their seat on the left, customer on the right. */
export function OwnerBookingRow({
  booking,
  busy,
  onOpen,
  onAccept,
  onDecline,
}: Props) {
  const { t } = useTranslation();
  const paid = booking.paymentStatus === "paid";
  const cancelled = booking.status === "cancelled";
  const rejected = booking.status === "rejected";
  const inactive = cancelled || rejected;
  const requested = booking.status === "new";
  const first = booking.seats[0];
  const last = booking.seats[booking.seats.length - 1];
  const seatText = booking.seats.length > 1 ? `${first}–${last}` : first;

  const identity = (
    <>
      <View className="items-center">
          <MiniCabin seats={booking.seats} width={44} muted={inactive} />
          <Text className="text-[10px] font-bold text-muted mt-0.5">{seatText}</Text>
        </View>

        <Avatar initials={booking.initials} size="sm" />

        <View className="flex-1">
          <Text
            className={cn(
              "text-base-lg font-bold",
              inactive ? "text-muted line-through" : "text-text",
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
              inactive ? "text-muted" : paid ? "text-success" : "text-warning",
            )}
            numberOfLines={1}
          >
            {rejected
              ? t("owner.statusRejected")
              : cancelled
                ? t("owner.refundDue")
                : paid
                ? t("owner.paidHesabpay")
                : t("owner.collectAtGate", { amount: booking.amount.toLocaleString("en-US") })}
          </Text>
        </View>
    </>
  );

  return (
    <View className="flex-row items-center gap-2 py-2.5 border-t border-secBorder">
      {onOpen ? (
        <Ripple
          onPress={onOpen}
          accessibilityLabel={`${booking.seats.join(", ")} ${booking.passengerName}`}
          className="flex-1 flex-row items-center gap-3 rounded-base"
        >
          {identity}
        </Ripple>
      ) : (
        <View className="flex-1 flex-row items-center gap-3">{identity}</View>
      )}

      <View className="items-end gap-1">
        <Text
          className={cn(
            "text-base-lg font-bold",
            inactive ? "text-muted line-through" : "text-text",
          )}
        >
          {booking.amount.toLocaleString("en-US")}
        </Text>
        {requested ? (
          <View className="flex-row items-center gap-1.5">
            <AppButton
              label={t("owner.cancel")}
              onPress={onDecline}
              stopPropagation
              disabled={busy}
              variant="danger"
              size="xs"
              pill
            />
            <AppButton
              label={t("owner.acceptShort")}
              onPress={onAccept}
              stopPropagation
              disabled={busy}
              size="xs"
              pill
            />
          </View>
        ) : (
          <View className="flex-row items-center gap-1">
            <Badge
              label={
                rejected
                  ? t("owner.statusRejected")
                  : cancelled
                    ? t("owner.tabCancelled")
                    : t("owner.tabConfirmed")
              }
              tone={inactive ? "red" : "green"}
              compact
            />
            <Text className="text-base-lg text-muted">›</Text>
          </View>
        )}
      </View>
    </View>
  );
}
