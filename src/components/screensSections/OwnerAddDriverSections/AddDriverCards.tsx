import { Image } from "expo-image";
import { Controller } from "react-hook-form";
import { Text, View } from "react-native";

import { Card } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import { Segmented } from "@/components/ui/Segmented";
import type { AddDriverScreen } from "@/hooks/useAddDriver";
import type { City } from "@/lib/api/types";
import { colors } from "@/utils/theme";

export function AddDriverPhotoCard({ screen }: { screen: AddDriverScreen }) {
  const { t, control, pickPhoto } = screen;

  return (
    <Card className="items-center gap-2 py-5">
      <Controller
        control={control}
        name="photo"
        render={({ field }) => (
          <Ripple
            onPress={() => pickPhoto(field.onChange)}
            accessibilityLabel={t("owner.addPhoto")}
            className="w-22 h-22 rounded-full border border-dashed border-primaryBorder bg-primarySoft items-center justify-center overflow-hidden"
          >
            {field.value ? (
              <Image
                source={{ uri: field.value }}
                style={{ width: "100%", height: "100%" }}
                contentFit="cover"
              />
            ) : (
              <>
                <Icon name="photo-camera" size={22} color={colors.primary} />
                <Text className="text-2xs font-bold text-primary mt-1">{t("owner.addPhoto")}</Text>
              </>
            )}
          </Ripple>
        )}
      />
      <Text className="text-sm text-secText text-center">{t("owner.addPhotoHint")}</Text>
    </Card>
  );
}

export function AddDriverFieldsCard({ screen }: { screen: AddDriverScreen }) {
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

      <View className="flex-row gap-2">
        <Controller
          control={control}
          name="vehicleModel"
          render={({ field, fieldState }) => (
            <Field
              className="flex-1"
              label={t("owner.vehicle")}
              placeholder={t("owner.vehicleModelPlaceholder")}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="plate"
          render={({ field, fieldState }) => (
            <Field
              className="flex-1"
              label={t("owner.plate")}
              placeholder={t("owner.platePlaceholder")}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              autoCapitalize="characters"
            />
          )}
        />
      </View>
    </Card>
  );
}

export function AddDriverStationCard({ screen }: { screen: AddDriverScreen }) {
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
