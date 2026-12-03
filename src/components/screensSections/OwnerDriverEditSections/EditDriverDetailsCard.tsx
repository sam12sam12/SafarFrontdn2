import { Controller } from "react-hook-form";
import { Text } from "react-native";

import type { EditDriverScreen } from "@/hooks/useEditDriver";
import { Card } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";

export function EditDriverDetailsCard({ screen }: { screen: EditDriverScreen }) {
  const { t, control } = screen;

  return (
    <Card className="gap-3">
      <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted">
        {t("owner.driverDetails")}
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
