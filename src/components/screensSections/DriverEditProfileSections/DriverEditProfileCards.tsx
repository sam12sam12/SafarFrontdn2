import { Controller } from "react-hook-form";
import { Text, View } from "react-native";

import { Card } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import type { DriverEditProfileScreen } from "@/hooks/useDriverEditProfile";
import type { Driver } from "@/lib/api/types";

export function DriverEditDetailsCard({
  screen,
  driver,
}: {
  screen: DriverEditProfileScreen;
  driver: Driver;
}) {
  const { t, control } = screen;

  return (
    <Card className="gap-3">
      <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted">
        {t("driver.yourDetails")}
      </Text>

      <Controller
        control={control}
        name="name"
        render={({ field, fieldState }) => (
          <Field
            label={t("owner.fullName")}
            placeholder={t("owner.fullNamePlaceholder")}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="phone"
        render={({ field, fieldState }) => (
          <Field
            label={t("owner.mobileNumber")}
            placeholder="70 000 0000"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            prefix="+93"
            keyboardType="phone-pad"
          />
        )}
      />

      <View className="flex-row items-center justify-between gap-3 border-t border-border pt-3">
        <Text className="text-sm text-secText">{t("owner.homeStation")}</Text>
        <Text className="flex-1 text-sm font-semibold text-text text-right" numberOfLines={1}>
          {driver.homeTerminal}
        </Text>
      </View>
    </Card>
  );
}

export function DriverEditSignInCard({ screen }: { screen: DriverEditProfileScreen }) {
  const { t, control } = screen;

  return (
    <Card className="gap-3">
      <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted">
        {t("driver.signIn")}
      </Text>

      <Controller
        control={control}
        name="email"
        render={({ field, fieldState }) => (
          <Field
            label={t("owner.email")}
            placeholder={t("owner.emailPlaceholder")}
            hint={t("owner.emailHint")}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            icon="mail"
            keyboardType="email-address"
            autoCapitalize="none"
          />
        )}
      />
    </Card>
  );
}

export function DriverEditVehicleCard({ screen }: { screen: DriverEditProfileScreen }) {
  const { t, control } = screen;

  return (
    <Card className="gap-3">
      <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted">
        {t("driver.vehicle")}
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
