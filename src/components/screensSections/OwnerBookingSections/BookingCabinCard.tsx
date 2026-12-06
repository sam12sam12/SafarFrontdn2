import { useState } from "react";
import { Text, View } from "react-native";

import { CabinManifest } from "@/components/trip/CabinManifest";
import { Badge } from "@/components/ui/Badge";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Card } from "@/components/ui/Card";
import { DetailRow } from "@/components/ui/DetailRow";
import type { useOwnerBookingDetail } from "@/hooks/useOwnerBookingDetail";
import type { Booking } from "@/lib/api/types";
import { formatNumber } from "@/lib/format";
import { cn } from "@/utils/cn";

function SeatLegend({ tone, label }: { tone: string; label: string }) {
  return (
    <View className="flex-row items-center gap-1">
      <View className={cn("w-2.5 h-2.5 rounded-[2px]", tone)} />
      <Text className="text-2xs font-semibold text-secText">{label}</Text>
    </View>
  );
}

/** The car and everyone on it — the same cabin the trip screen shows. Tapping
 * a taken seat opens that passenger's details right here. */
export function BookingCabinCard({ detail }: { detail: ReturnType<typeof useOwnerBookingDetail> }) {
  const { t, booking, trip, driver, tripSeats, bookedCount, tripBookings } = detail;
  const [picked, setPicked] = useState<Booking | null>(null);
  if (!booking) return null;

  const pickedPaid = picked
    ? picked.paymentStatus === "paid" || Boolean(picked.paymentCollectedAt)
    : false;

  return (
    <>
      <Card className="p-4">
        <View className="flex-row items-center justify-between gap-2">
          <View className="flex-1">
            <Text className="text-lg font-bold text-text">{t("owner.seatsHeading")}</Text>
            <Text className="text-xs text-secText mt-0.5">{t("owner.seatMapHint")}</Text>
          </View>
          <Badge
            label={t("owner.seatsBookedOf", { booked: bookedCount, total: trip?.seatsTotal ?? 4 })}
            tone="blue"
            icon="groups"
            compact
          />
        </View>

        <CabinManifest
          seats={tripSeats}
          bookings={tripBookings}
          driverName={driver?.name}
          onSeatPress={(_seat, other) => {
            if (other && other.id !== booking.id) setPicked(other);
          }}
        />

        <View className="flex-row items-center justify-around rounded-full bg-elevated border border-secBorder py-2">
          <SeatLegend tone="bg-card border border-border" label={t("owner.seatOpenShort")} />
          <SeatLegend tone="bg-disable border border-secBorder" label={t("seats.reserved")} />
        </View>
      </Card>

      <BottomSheet
        visible={Boolean(picked)}
        onClose={() => setPicked(null)}
        title={picked?.passengerName ?? ""}
      >
        {picked ? (
          <View>
            <View className="flex-row items-center gap-1.5 mb-2">
              <Badge label={t("owner.tabConfirmed")} tone="green" compact />
              <Badge
                label={t("owner.seatLabel", { seats: picked.seats.join(", ") })}
                tone="slate"
                compact
              />
            </View>

            <DetailRow label={t("owner.phone")} value={picked.phone} />
            <DetailRow label={t("owner.bookingCode")} value={picked.code} />
            <DetailRow
              label={t("owner.payment")}
              value={`${formatNumber(picked.amount)} ${t("common.afn")}`}
            />
            <DetailRow
              label={t("owner.paidWith")}
              value={pickedPaid ? t("owner.paidHesabpay") : t("owner.cashAtGate")}
            />
            {picked.pickup ? <DetailRow label={t("owner.pickup")} value={picked.pickup} /> : null}
            {picked.luggage ? <DetailRow label={t("owner.luggage")} value={picked.luggage} /> : null}
            {picked.note ? (
              <DetailRow label={t("owner.noteOptional")} value={picked.note} />
            ) : null}
          </View>
        ) : null}
      </BottomSheet>
    </>
  );
}
