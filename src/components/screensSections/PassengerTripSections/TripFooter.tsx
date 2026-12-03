import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";

type Props = {
  tripId: string;
  price: number;
  available: number;
  bookable: boolean;
  live: boolean;
  boarding: boolean;
  done: boolean;
};

/** Fare on the left, the single action the state allows on the right. */
export function TripFooter({ tripId, price, available, bookable, live, boarding, done }: Props) {
  const router = useRouter();
  const { t } = useTranslation();

  const statusText = live
    ? t("owner.statusOnRoad")
    : boarding
      ? t("trip.boardingNow")
      : done
        ? t("trip.completed")
        : available > 0
          ? t("trip.seatsAvailable", { count: available })
          : t("common.soldOut");

  const disabledLabel = done
    ? t("trip.completed")
    : live
      ? t("owner.statusOnRoad")
      : boarding
        ? t("trip.bookingClosed")
        : t("common.soldOut");

  return (
    <View className="absolute left-0 right-0 bottom-0 bg-card border-t border-border px-4 py-3 flex-row items-center justify-between">
      <View className="flex-1 pr-3">
        <View className="flex-row items-baseline gap-1">
          <Text className="text-2xl font-bold text-text">{price.toLocaleString("en-US")}</Text>
          <Text className="text-2xs font-semibold text-secText">{t("common.afn")}</Text>
        </View>
        <Text className="text-xs font-semibold text-secText mt-0.5" numberOfLines={1}>
          {statusText}
        </Text>
      </View>
      {bookable ? (
        <AppButton
          label={t("common.selectSeats")}
          icon="chevron-right"
          className="min-w-[150px]"
          onPress={() => router.push({ pathname: "/passenger/seats/[id]", params: { id: tripId } })}
        />
      ) : (
        <AppButton
          label={disabledLabel}
          disabled
          variant="secondary"
          className="min-w-[150px]"
        />
      )}
    </View>
  );
}
