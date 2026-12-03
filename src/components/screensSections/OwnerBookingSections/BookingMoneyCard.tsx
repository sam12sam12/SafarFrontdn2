import { Text, View } from "react-native";

import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { DetailRow } from "@/components/ui/DetailRow";
import type { useOwnerBookingDetail } from "@/hooks/useOwnerBookingDetail";
import { formatNumber } from "@/lib/format";
import { cn } from "@/utils/cn";

/** Notes the passenger left, then what they owe and how they're paying. */
export function BookingMoneyCard({ detail }: { detail: ReturnType<typeof useOwnerBookingDetail> }) {
  const { t, booking, trip, paid, detailRows } = detail;
  if (!booking) return null;

  return (
    <>
      {detailRows.length > 0 ? (
        <Card>
          <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted mb-1">
            {t("owner.passengerDetailsSection")}
          </Text>
          {detailRows.map((row, index) => (
            <View
              key={row.label}
              className={cn(
                "flex-row items-start justify-between gap-4 py-2.5",
                index > 0 && "border-t border-secBorder",
              )}
            >
              <Text className="text-base text-secText">{row.label}</Text>
              <Text className="flex-1 text-base-lg font-semibold text-text text-right">
                {row.value}
              </Text>
            </View>
          ))}
        </Card>
      ) : null}

      <Card>
        <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted">
          {t("owner.payment")}
        </Text>
        <View className="flex-row items-baseline gap-1.5 mt-1 mb-1">
          <Text className="text-3xl font-bold text-text">{formatNumber(booking.amount)}</Text>
          <Text className="text-base-lg font-semibold text-secText">{t("common.afn")}</Text>
        </View>
        <DetailRow
          className="border-t border-secBorder"
          label={trip?.service === "vip" ? t("owner.wholeCarFare") : t("owner.bookingFee")}
          value={`${formatNumber(booking.amount)} ${t("common.afn")}`}
        />
        <DetailRow
          className="border-t border-secBorder"
          label={t("owner.paidWith")}
          value={paid ? "HesabPay" : t("owner.cashAtGate")}
        />
        {booking.reference ? (
          <DetailRow
            className="border-t border-secBorder"
            label={t("owner.referenceShort")}
            value={booking.reference}
          />
        ) : null}
        <View className="flex-row items-center justify-between border-t border-secBorder py-2.5">
          <Text className="text-base text-secText flex-1">{t("owner.statusLabel")}</Text>
          <Badge
            label={paid ? t("common.paid") : t("owner.paysAtAgency")}
            tone={paid ? "green" : "amber"}
            compact
          />
        </View>
      </Card>
    </>
  );
}
