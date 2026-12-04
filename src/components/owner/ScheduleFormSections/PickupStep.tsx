import { Controller, useWatch, type Control } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import type { ScheduleTripFormValues } from "@/Schemas/scheduleTripSchema";
import { Card } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import type { City } from "@/lib/api/types";
import { formatTripDate } from "@/lib/dates";
import { useDriversQuery } from "@/lib/queries/driversQueries";

type Props = { control: Control<ScheduleTripFormValues> };

/** Step 3 — where passengers get in and out. Both boxes open on the agency
 * terminal of their city (Kabul ↔ Kandahar) and stay fully editable, for
 * the days a car is parked somewhere else. */
export default function PickupStep({ control }: Props) {
  const { t, i18n } = useTranslation();
  const values = useWatch({ control });
  const { data: drivers } = useDriversQuery();

  const cityName = (city: City) => t(`common.${city.toLowerCase()}`);
  const driverName = (drivers ?? []).find((driver) => driver.id === values.driverId)?.name;

  return (
    <KeyboardAwareScrollView
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      bottomOffset={24}
      contentContainerClassName="px-4 pb-8 gap-3"
    >
      <View className="rounded-lg bg-primarySolid p-3.5 shadow-card shadow-shadowColor">
        <Text className="text-2xs font-bold uppercase tracking-[1px] text-onPrimary/70">
          {t("owner.summary")}
        </Text>
        <Text className="text-lg font-bold text-onPrimary mt-0.5">
          {cityName(values.from ?? "Kandahar")} → {cityName(values.to ?? "Kabul")} ·{" "}
          {values.departTime} {values.departPeriod}
        </Text>
        <Text className="text-sm text-onPrimary/75 mt-0.5">
          {formatTripDate(values.date ?? "", i18n.language)} ·{" "}
          {values.service === "vip" ? t("owner.vipWholeCar") : t("owner.sharedSeats")} ·{" "}
          {driverName ?? t("owner.noDriverAssigned")}
        </Text>
      </View>

      <Card className="gap-3">
        <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted">
          {t("owner.sectionPickup")}
        </Text>

        <Controller
          control={control}
          name="boarding"
          render={({ field, fieldState }) => (
            <Field
              label={t("owner.pickupPoint")}
              hint={t("owner.pickupHint", { city: cityName(values.from ?? "Kandahar") })}
              error={fieldState.error?.message}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              multiline
              icon="trip-origin"
            />
          )}
        />

        <Controller
          control={control}
          name="dropoff"
          render={({ field, fieldState }) => (
            <Field
              label={t("owner.dropoffPoint")}
              hint={t("owner.dropoffHint", { city: cityName(values.to ?? "Kabul") })}
              error={fieldState.error?.message}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              multiline
              icon="place"
            />
          )}
        />
      </Card>
    </KeyboardAwareScrollView>
  );
}
