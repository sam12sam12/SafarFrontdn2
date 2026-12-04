import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";

function Stop({
  dotClassName,
  dotColor,
  label,
  point,
  time,
  connector,
}: {
  dotClassName?: string;
  dotColor?: string;
  label: string;
  point: string;
  time: string;
  connector?: boolean;
}) {
  return (
    <View className="flex-row">
      <View className="items-center w-5 pt-1">
        <View
          className={dotClassName ?? "w-2.5 h-2.5 rounded-full"}
          style={dotColor ? { backgroundColor: dotColor } : undefined}
        />
        {connector ? <View className="w-[2px] flex-1 bg-primaryBorder my-1" /> : null}
      </View>
      <View className={`flex-1 flex-row justify-between ${connector ? "pb-4" : ""}`}>
        <View className="flex-1 pr-2">
          <Text className="text-2xs font-bold uppercase tracking-[0.9px] text-muted">{label}</Text>
          <Text className="text-base-lg font-bold text-text mt-0.5">{point}</Text>
        </View>
        <Text className="text-sm text-secText mt-3">{time}</Text>
      </View>
    </View>
  );
}

/** Where the car leaves from and where it drops off. */
export function SeatPickupCard() {
  const { t } = useTranslation();

  return (
    <Card>
      <View className="flex-row items-center justify-between">
        <Text className="text-xl font-bold text-text">{t("seats.pickup")}</Text>
        <Icon name="place" size={20} color="#0B1220" />
      </View>

      <View className="mt-3.5">
        <Stop
          dotColor="#06B6D4"
          label={t("seats.boardingStop")}
          point={t("seats.boardingPoint")}
          time={t("seats.boardingTime")}
          connector
        />
        <Stop
          dotClassName="w-2.5 h-2.5 rounded-full bg-primarySolid"
          label={t("seats.arrivalTerminal")}
          point={t("seats.arrivalPoint")}
          time={t("seats.arrivalTime")}
        />
      </View>
    </Card>
  );
}
