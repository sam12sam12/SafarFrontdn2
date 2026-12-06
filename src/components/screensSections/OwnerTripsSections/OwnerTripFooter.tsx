import { useEffect } from "react";
import { Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { showToast } from "@/components/ui/Toast";
import type { OwnerTripDetailScreen } from "@/hooks/useOwnerTripDetail";
import type { TripStatus } from "@/lib/api/types";

export function OwnerTripFooter({ screen }: { screen: OwnerTripDetailScreen }) {
  const { t, trip, booked, bookedSeats, openEdit, setStatus, isUpdatingStatus, statusError } = screen;

  useEffect(() => {
    if (statusError) showToast("error", t("owner.tripActionFailed"), t("owner.tryAgain"));
  }, [statusError, t]);

  if (!trip) return null;

  const next: { status: TripStatus; label: string } | null =
    trip.status === "scheduled" || trip.status === "full"
      ? { status: "boarding", label: t("owner.startBoarding") }
      : trip.status === "boarding"
        ? { status: "on-road", label: t("owner.markDeparted") }
        : trip.status === "on-road"
          ? { status: "completed", label: t("owner.completeTrip") }
          : null;

  const advance = () => {
    if (!next) return;
    setStatus(next.status);
  };

  return (
    <View className="absolute left-0 right-0 bottom-0 bg-card border-t border-border px-4 py-3">
      <View className="flex-row items-center justify-between gap-3">
        <View className="flex-1 pr-1">
          <Text className="text-base-lg font-bold text-text">
            {t("owner.seatsBookedOf", { booked: bookedSeats, total: trip.seatsTotal })}
          </Text>
          <Text className="text-xs font-semibold text-secText mt-0.5" numberOfLines={1}>
            {`${booked.toLocaleString("en-US")} ${t("common.afn")} · ${t("owner.bookedSoFar")}`}
          </Text>
        </View>
        <View className="flex-row gap-2">
          <AppButton
            label={t("owner.manageTripTitle")}
            icon="tune"
            iconPosition="left"
            variant="secondary"
            size="sm"
            onPress={openEdit}
          />
          {next ? (
            <AppButton
              label={next.label}
              icon={next.status === "completed" ? "check" : "arrow-forward"}
              iconPosition="left"
              size="sm"
              loading={isUpdatingStatus}
              onPress={advance}
            />
          ) : (
            <AppButton
              label={t("owner.statusCompleted")}
              icon="check"
              iconPosition="left"
              size="sm"
              disabled
              onPress={() => undefined}
            />
          )}
        </View>
      </View>
    </View>
  );
}
