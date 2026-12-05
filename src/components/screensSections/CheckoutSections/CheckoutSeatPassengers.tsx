import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, TextInput, View } from "react-native";

import { CheckoutInputShell } from "@/components/screensSections/CheckoutSections/CheckoutInputShell";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import { SelectMenuSheet, type SelectOption } from "@/components/ui/SelectMenuSheet";
import type { useCheckoutForm } from "@/hooks/useCheckoutForm";
import { colors } from "@/utils/theme";

const LABEL = "text-2xs font-bold uppercase tracking-[0.9px] text-muted mb-1.5";

type Props = {
  form: ReturnType<typeof useCheckoutForm>;
};

/** Every seat after the first has its own traveller. The conductor's manifest
 * cannot have one name spread over four seats. */
export function CheckoutSeatPassengers({ form }: Props) {
  const { t } = useTranslation();
  const [sheetSeat, setSheetSeat] = useState<string | null>(null);

  if (form.extraSeats.length === 0) return null;

  const savedOptions: SelectOption<string>[] = form.savedPassengers.map((passenger) => ({
    value: passenger.id,
    label: `${passenger.name} · ${passenger.phone}`,
    icon: "person",
  }));

  return (
    <Card>
      <View className="flex-row items-start justify-between">
        <View className="flex-1 pr-2">
          <Text className="text-xl font-bold text-text">{t("payment.seatPassengers")}</Text>
          <Text className="text-xs text-secText mt-0.5">{t("payment.seatPassengersSub")}</Text>
        </View>
        <Badge label={t("payment.seatsCount", { count: form.seatIds.length })} tone="blue" />
      </View>

      <View className="gap-3 mt-4">
        {form.extraSeats.map((seatId) => {
          const passenger = form.seatPassengers[seatId] ?? { name: "", phone: "" };
          return (
            <View key={seatId} className="rounded-base border border-secBorder bg-elevated p-3">
              <View className="flex-row items-center justify-between mb-2">
                <View className="flex-row items-center gap-2">
                  <View className="w-7 h-7 rounded-full bg-primarySoft items-center justify-center">
                    <Icon name="airline-seat-recline-normal" size={15} color={colors.primary} />
                  </View>
                  <Text className="text-base font-bold text-text">
                    {t("payment.seatLabel", { seat: seatId })}
                  </Text>
                </View>
                {form.savedPassengers.length > 0 ? (
                  <Ripple
                    onPress={() => setSheetSeat(seatId)}
                    accessibilityLabel={t("payment.useSavedPassenger")}
                    className="flex-row items-center gap-1 rounded-full bg-primarySoft px-2.5 py-1"
                  >
                    <Icon name="group" size={13} color={colors.primary} />
                    <Text className="text-2xs font-bold text-primary">
                      {t("payment.useSavedPassenger")}
                    </Text>
                  </Ripple>
                ) : null}
              </View>

              <Text className={LABEL}>{t("payment.fullName")}</Text>
              <CheckoutInputShell icon="badge">
                <TextInput
                  value={passenger.name}
                  onChangeText={(name) => form.setSeatPassenger(seatId, { name })}
                  placeholder={t("payment.namePlaceholder")}
                  placeholderTextColor={colors.placeholder}
                  className="flex-1 text-base font-semibold text-text"
                />
              </CheckoutInputShell>

              <View className="mt-2.5">
                <Text className={LABEL}>{t("payment.phone")}</Text>
                <CheckoutInputShell icon="phone">
                  <TextInput
                    value={passenger.phone}
                    onChangeText={(phone) => form.setSeatPassenger(seatId, { phone })}
                    keyboardType="phone-pad"
                    placeholder={t("payment.phonePlaceholder")}
                    placeholderTextColor={colors.placeholder}
                    className="flex-1 text-base font-semibold text-text"
                  />
                </CheckoutInputShell>
              </View>
            </View>
          );
        })}
      </View>

      <SelectMenuSheet
        visible={sheetSeat !== null}
        onClose={() => setSheetSeat(null)}
        title={t("payment.useSavedPassenger")}
        options={savedOptions}
        value={sheetSeat ? (form.seatPassengers[sheetSeat]?.name ?? "") : ""}
        onSelect={(id) => {
          const passenger = form.savedPassengers.find((item) => item.id === id);
          if (passenger && sheetSeat) {
            form.applySavedPassenger(sheetSeat, { name: passenger.name, phone: passenger.phone });
          }
          setSheetSeat(null);
        }}
      />
    </Card>
  );
}
