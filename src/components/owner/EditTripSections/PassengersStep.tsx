import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import { CabinManifest } from "@/components/trip/CabinManifest";
import { AppButton } from "@/components/ui/AppButton";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import type { Booking, Seat } from "@/lib/api/types";
import { cn } from "@/utils/cn";

type Props = {
  seats: Seat[];
  bookings: Booking[];
  driverName?: string;
  bookedCount: number;
  seatsTotal: number;
  onAdd: () => void;
  onEdit: (booking: Booking) => void;
  onRemove: (booking: Booking) => void;
  onSeatPress: (seat: Seat, booking?: Booking) => void;
};

/**
 * Step 3 of the edit wizard — who is already on the car, which seats are still
 * open, and the two corrections an owner makes at the counter: add a walk-in,
 * or fix a passenger whose details were taken down wrong.
 */
export default function PassengersStep({
  seats,
  bookings,
  driverName,
  bookedCount,
  seatsTotal,
  onAdd,
  onEdit,
  onRemove,
  onSeatPress,
}: Props) {
  const { t } = useTranslation();
  const freeSeats = seats.filter((seat) => seat.status === "available").length;

  return (
    <KeyboardAwareScrollView
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      bottomOffset={24}
      contentContainerClassName="px-4 pb-8 gap-3"
    >
      <Card className="p-4">
        <View className="flex-row items-center justify-between gap-2">
          <View className="flex-1">
            <Text className="text-lg font-bold text-text">{t("owner.seatsHeading")}</Text>
            <Text className="text-xs text-secText mt-0.5">{t("owner.tapSeat")}</Text>
          </View>
          <Badge
            label={t("owner.seatsBookedOf", { booked: bookedCount, total: seatsTotal })}
            tone="blue"
            icon="groups"
            compact
          />
        </View>

        <CabinManifest
          seats={seats}
          bookings={bookings}
          driverName={driverName}
          onSeatPress={onSeatPress}
        />

        <View className="flex-row items-center justify-around rounded-full bg-elevated border border-secBorder py-2 mt-2">
          <Legend tone="bg-card border border-border" label={t("owner.seatOpenShort")} />
          <Legend tone="bg-disable border border-secBorder" label={t("seats.reserved")} />
        </View>

        <AppButton
          label={t("owner.addPassenger")}
          variant="ghost"
          size="sm"
          icon="person-add"
          iconPosition="left"
          className="mt-3"
          disabled={freeSeats === 0}
          onPress={onAdd}
        />
        {freeSeats === 0 ? (
          <Text className="text-xs text-warning text-center mt-1.5">
            {t("owner.noFreeSeats")}
          </Text>
        ) : null}
      </Card>

      <Card className="p-4">
        <View className="flex-row items-center justify-between gap-2">
          <Text className="text-lg font-bold text-text">{t("owner.passengers")}</Text>
          <Badge
            label={t("owner.bookingCount", { count: bookings.length })}
            tone="slate"
            compact
          />
        </View>
        <Text className="text-xs text-secText mt-0.5">{t("owner.editPassengersHint")}</Text>

        {bookings.length === 0 ? (
          <EmptyState
            icon="groups"
            title={t("owner.noPassengersYet")}
            description={t("owner.noPassengersYetBody")}
            actionLabel={freeSeats > 0 ? t("owner.addPassenger") : undefined}
            onAction={freeSeats > 0 ? onAdd : undefined}
            position="top"
          />
        ) : (
          <View className="mt-2">
            {bookings.map((booking, index) => (
              <View
                key={booking.id}
                className={cn(
                  "flex-row items-center gap-3 py-2.5",
                  index > 0 && "border-t border-secBorder",
                )}
              >
                <Avatar initials={booking.initials} size="sm" />
                <View className="flex-1">
                  <Text className="text-base-lg font-bold text-text" numberOfLines={1}>
                    {booking.passengerName}
                  </Text>
                  <Text className="text-sm text-secText mt-0.5" numberOfLines={1}>
                    {booking.seats.map((seat) => t("driver.seat", { seat })).join(", ")}
                    {booking.phone ? ` · ${booking.phone}` : ""}
                  </Text>
                </View>
                <View className="items-end gap-1">
                  <Text className="text-base-lg font-bold text-text">
                    {booking.amount.toLocaleString("en-US")}
                  </Text>
                  <View className="flex-row items-center gap-1.5">
                    <AppButton
                      label={t("owner.edit")}
                      variant="secondary"
                      size="xs"
                      pill
                      onPress={() => onEdit(booking)}
                    />
                    <AppButton
                      label={t("owner.removeShort")}
                      variant="danger"
                      size="xs"
                      pill
                      onPress={() => onRemove(booking)}
                    />
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}
      </Card>
    </KeyboardAwareScrollView>
  );
}

function Legend({ tone, label }: { tone: string; label: string }) {
  return (
    <View className="flex-row items-center gap-1">
      <View className={cn("w-2.5 h-2.5 rounded-[2px]", tone)} />
      <Text className="text-2xs font-semibold text-secText">{label}</Text>
    </View>
  );
}
