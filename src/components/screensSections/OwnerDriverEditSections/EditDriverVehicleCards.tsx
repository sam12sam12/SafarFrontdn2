import { Controller } from "react-hook-form";
import { Text, View } from "react-native";

import { Card } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import { Segmented } from "@/components/ui/Segmented";
import { Toggle } from "@/components/ui/Toggle";
import type { EditDriverScreen } from "@/hooks/useEditDriver";
import type { City } from "@/lib/api/types";

export function EditDriverStationCard({ screen }: { screen: EditDriverScreen }) {
  const { t, control, baseHint } = screen;

  return (
    <Card className="gap-3">
      <Text className="text-base-lg font-semibold text-text">{t("owner.homeStation")}</Text>
      <Controller
        control={control}
        name="base"
        render={({ field }) => (
          <Segmented
            options={[
              { label: t("common.kandahar"), value: "Kandahar" },
              { label: t("common.kabul"), value: "Kabul" },
            ]}
            value={field.value}
            onChange={(value) => field.onChange(value as City)}
          />
        )}
      />
      <Text className="text-sm text-muted">{baseHint}</Text>
    </Card>
  );
}

export function EditDriverVehicleCard({ screen }: { screen: EditDriverScreen }) {
  const { t, control } = screen;

  return (
    <Card className="gap-3">
      <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted">
        {t("owner.vehicleSection")}
      </Text>

      <Controller
        control={control}
        name="vehicleModel"
        render={({ field }) => (
          <Field
            label={t("owner.vehicleModel")}
            value={field.value ?? ""}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            placeholder="Toyota Fielder 2018"
          />
        )}
      />

      <Controller
        control={control}
        name="plate"
        render={({ field }) => (
          <Field
            label={t("owner.vehiclePlate")}
            value={field.value ?? ""}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            placeholder="KDR-45210"
          />
        )}
      />
    </Card>
  );
}

export function EditDriverAvailabilityCard({ screen }: { screen: EditDriverScreen }) {
  const { t, control } = screen;

  return (
    <Card className="flex-row items-center gap-3">
      <View className="flex-1">
        <Text className="text-base-lg font-bold text-text">{t("owner.canTakeTrips")}</Text>
        <Text className="text-sm text-secText mt-0.5">{t("owner.canTakeTripsSub")}</Text>
      </View>
      <Controller
        control={control}
        name="canTakeTrips"
        render={({ field }) => (
          <Toggle
            value={field.value}
            onChange={field.onChange}
            accessibilityLabel={t("owner.canTakeTrips")}
          />
        )}
      />
    </Card>
  );
}
