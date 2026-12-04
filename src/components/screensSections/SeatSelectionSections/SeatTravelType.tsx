import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Icon } from "@/components/ui/Icon";
import { colors } from "@/utils/theme";

/** "Pick your seats" is live; hiring the whole car is shown but not sold yet. */
export function SeatTravelType({ firstSeat }: { firstSeat?: string }) {
  const { t } = useTranslation();

  return (
    <View>
      <Text className="text-base-lg font-bold text-text">{t("seats.travelType")}</Text>
      <View className="flex-row gap-2.5 mt-2">
        <View className="flex-1 rounded-base border border-primarySolid bg-primarySoft p-3">
          <View className="flex-row items-center gap-2">
            <Icon name="radio-button-checked" size={16} color={colors.primary} />
            <Text className="text-base-lg font-bold text-text">{t("seats.specificSeats")}</Text>
          </View>
          <Text className="text-2xs text-secText mt-1.5">
            {firstSeat ? t("seats.seatSelected", { seat: firstSeat }) : t("seats.noSeat")}
          </Text>
        </View>
        <View className="flex-1 rounded-base border border-border bg-disable p-3 opacity-60">
          <View className="flex-row items-center gap-2">
            <Icon name="radio-button-unchecked" size={16} color={colors.muted} />
            <Text className="text-base-lg font-bold text-secText">{t("seats.entireCar")}</Text>
          </View>
          <Text className="text-2xs text-muted mt-1.5">{t("seats.unavailable")}</Text>
        </View>
      </View>
    </View>
  );
}
