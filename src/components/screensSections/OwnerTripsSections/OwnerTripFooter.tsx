import { Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import type { OwnerTripDetailScreen } from "@/hooks/useOwnerTripDetail";

export function OwnerTripFooter({ screen }: { screen: OwnerTripDetailScreen }) {
  const { t, trip, booked, bookedSeats, openEdit } = screen;

  if (!trip) return null;

  return (
    <View className="absolute left-0 right-0 bottom-0 bg-card border-t border-border px-4 py-3 flex-row items-center justify-between">
      <View className="flex-1 pr-3">
        <Text className="text-base-lg font-bold text-text">
          {t("owner.seatsBookedOf", { booked: bookedSeats, total: trip.seatsTotal })}
        </Text>
        <Text className="text-xs font-semibold text-secText mt-0.5" numberOfLines={1}>
          {`${booked.toLocaleString("en-US")} ${t("common.afn")} · ${t("owner.bookedSoFar")}`}
        </Text>
      </View>
      <AppButton
        label={t("owner.manageTripTitle")}
        icon="tune"
        iconPosition="left"
        className="min-w-37.5"
        onPress={openEdit}
      />
    </View>
  );
}
