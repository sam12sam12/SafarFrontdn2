import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import type { Seat } from "@/lib/api/types";
import { cn } from "@/utils/cn";
import { colors } from "@/utils/theme";

type Props = {
  seat?: Seat;
  selected: boolean;
  onPress: () => void;
  extraLabel?: string;
  cursor?: boolean;
};

/** One seat in the cabin drawing, with its price or its reserved state. */
export function CabinSeat({ seat, selected, onPress, extraLabel, cursor }: Props) {
  const { t } = useTranslation();
  if (!seat) return <View className="flex-1" />;

  const available = seat.status === "available";
  const reserved = seat.status === "paid" || seat.status === "due" || seat.status === "walk-in";

  return (
    <View className="flex-1 relative">
      {extraLabel && available ? (
        <View className="absolute -top-2 right-2 z-10 rounded-full bg-primarySolid px-1.5 py-0.5">
          <Text className="text-2xs font-bold text-onPrimary">{extraLabel}</Text>
        </View>
      ) : null}
      <Ripple
        onPress={onPress}
        disabled={!available}
        accessibilityLabel={`Seat ${seat.id}`}
        className={cn(
          "w-full h-full rounded-md border items-center justify-center px-1 py-1.5",
          selected
            ? "bg-primarySolid border-primarySolid"
            : reserved
              ? "bg-disable border-secBorder"
              : "bg-card border-border",
        )}
      >
        {cursor && available ? (
          <Icon name="touch-app" size={16} color={colors.primary} />
        ) : (
          <Icon
            name={reserved ? "airline-seat-recline-extra" : "airline-seat-recline-normal"}
            size={19}
            color={selected ? colors.onPrimary : reserved ? "#94A3B8" : colors.primary}
          />
        )}
        <Text
          className={cn(
            "text-sm font-bold mt-1.5",
            selected ? "text-onPrimary" : reserved ? "text-muted" : "text-text",
          )}
        >
          Seat {seat.id}
        </Text>

        {selected ? (
          <>
            <Text className="text-2xs text-onPrimary/80 mt-0.5">
              {seat.id === "01" ? t("seats.extraLegroom") : `${t("seats.window")} •`}
            </Text>
            <Text className="text-2xs font-semibold text-onPrimary/90">{t("seats.yours")}</Text>
          </>
        ) : reserved ? (
          <Text className="text-2xs text-muted mt-0.5">{t("seats.reserved")}</Text>
        ) : seat.legroom ? (
          <Text className="text-2xs text-secText mt-0.5">{t("seats.extraLegroom")}</Text>
        ) : (
          <Text className="text-2xs text-secText mt-0.5">
            {seat.price.toLocaleString("en-US")} AFN
          </Text>
        )}
      </Ripple>
    </View>
  );
}
