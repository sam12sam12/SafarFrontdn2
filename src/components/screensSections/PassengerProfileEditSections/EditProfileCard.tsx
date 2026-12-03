import { Controller } from "react-hook-form";
import { View } from "react-native";

import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import type { EditPassengerProfileScreen } from "@/hooks/useEditPassengerProfile";

export function EditProfileCard({ screen }: { screen: EditPassengerProfileScreen }) {
  const { t, control, profile } = screen;

  return (
    <Card>
      <View className="items-center">
        <Avatar
          initials={profile?.initials ?? "AP"}
          photo={profile?.avatarUrl ? { uri: profile.avatarUrl } : undefined}
          size="lg"
          verified
        />
      </View>

      <Controller
        control={control}
        name="name"
        render={({ field, fieldState }) => (
          <Field
            className="mt-4"
            label={t("editProfile.name")}
            icon="badge"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            placeholder={t("payment.namePlaceholder")}
          />
        )}
      />
      <Controller
        control={control}
        name="phone"
        render={({ field, fieldState }) => (
          <Field
            className="mt-3"
            label={t("editProfile.phone")}
            icon="phone"
            keyboardType="phone-pad"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            placeholder={t("payment.phonePlaceholder")}
          />
        )}
      />
      <Controller
        control={control}
        name="email"
        render={({ field, fieldState }) => (
          <Field
            className="mt-3"
            label={t("editProfile.email")}
            icon="mail-outline"
            keyboardType="email-address"
            value={field.value ?? ""}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            placeholder="name@example.com"
          />
        )}
      />
    </Card>
  );
}
