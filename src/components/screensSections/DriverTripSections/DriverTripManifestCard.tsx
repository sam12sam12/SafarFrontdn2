import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { Ripple } from "@/components/ui/Ripple";
import { showToast } from "@/components/ui/Toast";
import type { DriverTripDetailScreen } from "@/hooks/useDriverTripDetail";
import type { Booking } from "@/lib/api/types";
import { useCollectCashMutation, useDriverSeatStateMutation } from "@/lib/queries/driverAppQueries";
import { formatNumber } from "@/lib/format";
import { cn } from "@/utils/cn";

type PendingCash = { id: string; name: string; amount: number };

export function DriverTripManifestCard({ screen }: { screen: DriverTripDetailScreen }) {
  const { t } = useTranslation();
  const { trip, bookings, canBoard } = screen;
  const [pendingCash, setPendingCash] = useState<PendingCash | null>(null);
  const seatMutation = useDriverSeatStateMutation(trip?.id ?? "");
  const cashMutation = useCollectCashMutation(trip?.id ?? "");

  if (!trip) return null;

  async function collect() {
    if (!pendingCash) return;
    try {
      await cashMutation.mutateAsync(pendingCash.id);
      setPendingCash(null);
      showToast("success", t("driver.cash.collectedTitle"), t("driver.cash.collectedBody"));
    } catch {
      setPendingCash(null);
      showToast("error", t("driver.cash.failed"));
    }
  }

  return (
    <Card>
      <View className="flex-row items-center justify-between">
        <Text className="text-lg font-bold text-text">{t("driver.manifest.heading")}</Text>
        <Badge label={`${bookings.length}`} tone="blue" icon="groups" compact />
      </View>

      {bookings.length === 0 ? (
        <Text className="text-sm text-muted text-center py-5">{t("driver.manifest.empty")}</Text>
      ) : (
        bookings.map((booking, index) => (
          <View key={booking.id}>
            <BookingBlock
              booking={booking}
              canBoard={canBoard}
              busy={seatMutation.isPending}
              onSeat={(seatId, state) =>
                seatMutation.mutate(
                  { bookingId: booking.id, seatId, state },
                  {
                    onError: () => showToast("error", t("driver.actions.failed")),
                  },
                )
              }
              onCash={() =>
                setPendingCash({
                  id: booking.id,
                  name: booking.passengerName,
                  amount: booking.amount,
                })
              }
            />
            {index < bookings.length - 1 ? <View className="h-[1px] bg-secBorder my-2" /> : null}
          </View>
        ))
      )}

      <ConfirmationModal
        visible={Boolean(pendingCash)}
        loading={cashMutation.isPending}
        title={t("driver.cash.confirmTitle")}
        description={t("driver.cash.confirmBody", {
          amount: formatNumber(pendingCash?.amount ?? 0),
          name: pendingCash?.name ?? "",
        })}
        confirmLabel={t("driver.cash.collect")}
        onConfirm={collect}
        onCancel={() => setPendingCash(null)}
      />
    </Card>
  );
}

function BookingBlock({
  booking,
  canBoard,
  busy,
  onSeat,
  onCash,
}: {
  booking: Booking;
  canBoard: boolean;
  busy: boolean;
  onSeat: (seatId: string, state: "boarded" | "no_show" | "pending") => void;
  onCash: () => void;
}) {
  const { t } = useTranslation();
  const paid = Boolean(booking.paymentCollectedAt);

  return (
    <View className="mt-3 rounded-md bg-mainBack border border-border p-2.5">
      <View className="flex-row items-center justify-between gap-2">
        <View className="flex-1">
          <Text className="text-xs font-bold text-text">
            {booking.passengerName} · {booking.code}
          </Text>
          <Text className="text-2xs text-muted mt-0.5">
            {booking.seats.join(", ")} · {formatNumber(booking.amount)} AFN
          </Text>
        </View>
        <Badge
          label={paid ? t("driver.manifest.paid") : t("driver.manifest.dueAmount", { amount: formatNumber(booking.amount) })}
          tone={paid ? "green" : "amber"}
          compact
        />
      </View>

      <View className="gap-1.5 mt-2">
        {booking.passengers.map((passenger) => {
          const state = passenger.boardedAt ? "boarded" : passenger.noShowAt ? "no-show" : "pending";
          return (
            <View key={passenger.seat} className="flex-row items-center gap-2">
              <View className="w-6 h-6 rounded-full bg-disable items-center justify-center">
                <Text className="text-2xs font-bold text-secText">{passenger.seat}</Text>
              </View>
              <Text className="text-2xs text-secText flex-1" numberOfLines={1}>
                {passenger.name}
              </Text>
              <Text
                className={cn(
                  "text-2xs font-semibold mr-1",
                  state === "boarded"
                    ? "text-success"
                    : state === "no-show"
                      ? "text-error"
                      : "text-muted",
                )}
              >
                {t(`driver.manifest.${state === "no-show" ? "noShow" : state}`)}
              </Text>
              {canBoard ? (
                <View className="flex-row gap-1">
                  <SeatAction
                    label={t("driver.manifest.board")}
                    active={state === "boarded"}
                    onPress={() => onSeat(passenger.seat, "boarded")}
                    disabled={busy}
                  />
                  <SeatAction
                    label={t("driver.manifest.noShow")}
                    active={state === "no-show"}
                    danger
                    onPress={() => onSeat(passenger.seat, "no_show")}
                    disabled={busy}
                  />
                </View>
              ) : null}
            </View>
          );
        })}
      </View>

      {paid ? null : (
        <Ripple
          onPress={onCash}
          disabled={busy}
          accessibilityLabel={t("driver.cash.collect")}
          className="self-start rounded-full bg-primarySoft px-3 py-1.5 mt-2"
        >
          <Text className="text-2xs font-bold text-primary">{t("driver.cash.collect")}</Text>
        </Ripple>
      )}
    </View>
  );
}

function SeatAction({
  label,
  active,
  danger,
  disabled,
  onPress,
}: {
  label: string;
  active: boolean;
  danger?: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Ripple
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={label}
      className={cn(
        "rounded-full px-2 py-1 border",
        active
          ? danger
            ? "bg-error/10 border-error/30"
            : "bg-successSoft border-success/30"
          : "bg-card border-secBorder",
      )}
    >
      <Text
        className={cn(
          "text-2xs font-bold",
          active ? (danger ? "text-error" : "text-success") : "text-secText",
        )}
      >
        {label}
      </Text>
    </Ripple>
  );
}
