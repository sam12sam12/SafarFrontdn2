import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { CarCabin } from "@/components/passenger/CarCabin";
import { CabinSeat } from "@/components/screensSections/SeatSelectionSections/CabinSeat";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import type { Seat, Trip, TripDriver } from "@/lib/api/types";
import { colors } from "@/utils/theme";

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <View className="flex-row items-center gap-1">
      <View className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }} />
      <Text className="text-2xs font-semibold text-secText">{label}</Text>
    </View>
  );
}

type Props = {
  driver?: TripDriver;
  trip?: Trip;
  selected: string[];
  seatById: (id: string) => Seat | undefined;
  onToggle: (seat: Seat) => void;
};

/** The car cabin with seat 01's legroom premium in front and 02–04 behind. */
export function SeatCabinCard({ driver: driverProp, trip, selected, seatById, onToggle }: Props) {
  const { t } = useTranslation();
  const driver = driverProp ?? trip?.driver;
  const frontSeat = seatById("01");
  // The premium comes from the seat the API priced, never a hardcoded +150.
  const frontPremium =
    frontSeat && trip ? Math.max(frontSeat.price - trip.price, 0) : 0;

  return (
    <Card className="p-4">
      <View className="flex-row items-start justify-between">
        <View className="flex-1 pr-3">
          <Text className="text-xl font-bold text-text">{t("seats.selectCabin")}</Text>
          <Text className="text-sm text-secText mt-1">{t("seats.vehicleSub")}</Text>
        </View>
        <View className="flex-row items-center gap-1.5 rounded-base bg-elevated px-2.5 py-1.5">
          <Icon name="ac-unit" size={13} color={colors.secText} />
          <Text className="text-2xs font-semibold text-secText leading-3">{t("seats.dualAc")}</Text>
        </View>
      </View>

      <CarCabin>
        <View
          style={{ position: "absolute", top: "19%", left: "12%", right: "12%", height: "29%" }}
          className="flex-row justify-between"
        >
          <View
            style={{ width: "42%" }}
            className="rounded-md bg-elevated border border-secBorder items-center justify-center"
          >
            <Icon name="grid-view" size={20} color="#B6C2D2" />
            <Text className="text-xs font-semibold text-secText mt-2" numberOfLines={1}>
              {driver?.name.replace(/^Ustad\s+/, "") ?? "—"}
            </Text>
            <Text className="text-2xs text-muted mt-0.5">{t("seats.chauffeur")}</Text>
          </View>
          <View style={{ width: "42%" }}>
            <CabinSeat
              seat={seatById("01")}
              selected={selected.includes("01")}
              onPress={() => {
                const seat = seatById("01");
                if (seat) onToggle(seat);
              }}
              extraLabel={
                frontPremium > 0 ? `+${frontPremium.toLocaleString("en-US")} AFN` : undefined
              }
              cursor
            />
          </View>
        </View>

        <View
          style={{ position: "absolute", bottom: "6%", left: "6%", right: "6%", height: "30%" }}
          className="flex-row gap-2"
        >
          {["02", "03", "04"].map((id) => {
            const seat = seatById(id);
            return (
              <CabinSeat
                key={id}
                seat={seat}
                selected={selected.includes(id)}
                onPress={() => {
                  if (seat) onToggle(seat);
                }}
              />
            );
          })}
        </View>
      </CarCabin>

      <View className="flex-row items-center justify-around bg-elevated rounded-full py-2.5 mt-3">
        <LegendItem color="#0B1220" label={t("seats.available")} />
        <LegendItem color="#1D4ED8" label={t("seats.selected")} />
        <LegendItem color="#CBD5E1" label={t("seats.reserved")} />
        {/* The driver block is grey, not the same near-black as an open seat. */}
        <LegendItem color="#94A3B8" label={t("seats.driver")} />
      </View>
    </Card>
  );
}
