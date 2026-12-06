import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { CarCabin } from "@/components/passenger/CarCabin";
import { Icon } from "@/components/ui/Icon";
import type { Seat } from "@/lib/api/types";
import { cn } from "@/utils/cn";
import { colors } from "@/utils/theme";

type Props = {
  /** The seats this booking holds — the only ones priced. */
  seats: Seat[];
  /** The whole car, so unselected seats still draw as neutral tiles. */
  allSeats: Seat[];
};

function SeatTile({ seat, held }: { seat?: Seat; held: boolean }) {
  const { t } = useTranslation();
  if (!seat) return <View className="flex-1" />;

  return (
    <View
      className={cn(
        "flex-1 rounded-md border items-center justify-center px-0.5 py-1",
        held ? "bg-primarySoft border-primary" : "bg-card border-border",
      )}
    >
      <Text
        className={cn("text-2xs font-bold", held ? "text-primary" : "text-muted")}
        numberOfLines={1}
      >
        {seat.id}
      </Text>
      {held ? (
        <>
          <Text className="text-[10px] font-bold text-primary mt-0.5" numberOfLines={1}>
            {seat.price.toLocaleString("en-US")}
          </Text>
          <Text className="text-[8px] font-semibold text-primary/70" numberOfLines={1}>
            {t("common.afn")}
          </Text>
        </>
      ) : null}
    </View>
  );
}

/**
 * The cabin reduced to what a fare card needs: the car shell, its four seat
 * positions and the fare inside each held seat. Read-only — checkout is not a
 * seat picker, so the price lives in the seat tile instead of a fare row.
 */
export function CheckoutSeatMap({ seats, allSeats }: Props) {
  const held = new Set(seats.map((seat) => seat.id));
  const car = allSeats.length > 0 ? allSeats : seats;
  const seatById = (id: string) => car.find((seat) => seat.id === id);

  return (
    <View className="items-center">
      <View style={{ width: 210 }}>
        <CarCabin className="mt-2">
          <View
            style={{ position: "absolute", top: "19%", left: "12%", right: "12%", height: "29%" }}
            className="flex-row justify-between"
          >
            <View
              style={{ width: "42%" }}
              className="rounded-md bg-elevated border border-secBorder items-center justify-center"
            >
              <Icon name="grid-view" size={16} color={colors.muted} />
            </View>
            <View style={{ width: "42%" }}>
              <SeatTile seat={seatById("01")} held={held.has("01")} />
            </View>
          </View>

          <View
            style={{ position: "absolute", bottom: "6%", left: "6%", right: "6%", height: "30%" }}
            className="flex-row gap-2"
          >
            {["02", "03", "04"].map((id) => (
              <SeatTile key={id} seat={seatById(id)} held={held.has(id)} />
            ))}
          </View>
        </CarCabin>
      </View>
    </View>
  );
}
