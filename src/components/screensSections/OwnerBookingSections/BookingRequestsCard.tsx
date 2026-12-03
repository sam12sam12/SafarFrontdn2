import { useRouter } from "expo-router";
import { Text, View } from "react-native";

import { OwnerBookingRow } from "@/components/owner/OwnerBookingRow";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import type { useOwnerBookingDetail } from "@/hooks/useOwnerBookingDetail";

/** Who wants which seat on this departure, with inline accept/decline. */
export function BookingRequestsCard({
  detail,
}: {
  detail: ReturnType<typeof useOwnerBookingDetail>;
}) {
  const router = useRouter();
  const { t, tripBookings, pendingOnTrip, busy, acceptBooking, declineBooking } = detail;

  return (
    <Card>
      <View className="flex-row items-center justify-between gap-2">
        <Text className="text-lg font-bold text-text">{t("owner.tripBookings")}</Text>
        {pendingOnTrip > 0 ? (
          <Badge label={t("owner.pendingRequests", { count: pendingOnTrip })} tone="amber" compact />
        ) : null}
      </View>
      <Text className="text-xs text-secText mt-0.5">{t("owner.tripBookingsHint")}</Text>

      <View className="mt-1">
        {tripBookings.map((entry) => (
          <OwnerBookingRow
            key={entry.id}
            booking={entry}
            busy={busy}
            onOpen={() => router.push({ pathname: "/owner/booking/[id]", params: { id: entry.id } })}
            onAccept={() => acceptBooking(entry)}
            onDecline={() => declineBooking(entry)}
          />
        ))}
      </View>
    </Card>
  );
}
