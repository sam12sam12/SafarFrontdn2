import { zodResolver } from "@hookform/resolvers/zod";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect } from "react";
import { Controller, type FieldErrors, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import {
  type EditDriverFormValues,
  getEditDriverDefaults,
  toUpdateDriverInput,
  useEditDriverSchema,
} from "@/Schemas/editDriverSchema";
import { OwnerDriverProfileSkeleton } from "@/components/skeletons/OwnerSkeletons";
import { AppButton } from "@/components/ui/AppButton";
import { AppHeader } from "@/components/ui/AppHeader";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field } from "@/components/ui/Field";
import { Screen } from "@/components/ui/Screen";
import { Segmented } from "@/components/ui/Segmented";
import { showToast } from "@/components/ui/Toast";
import { Toggle } from "@/components/ui/Toggle";
import type { City } from "@/lib/api/types";
import { useDriver, useUpdateDriver } from "@/lib/queries/driversQueries";
import { dismissLoading, showLoading } from "@/Stores/useLoadingStore";

export default function OwnerEditDriverScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t } = useTranslation();
  const driverQuery = useDriver(id);
  const { data: driver, isLoading } = driverQuery;
  const updateDriver = useUpdateDriver();
  const schema = useEditDriverSchema();

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<EditDriverFormValues>({
    resolver: zodResolver(schema),
    defaultValues: getEditDriverDefaults(driver),
  });

  const values = useWatch({ control });
  const baseHint =
    values.base === "Kabul"
      ? t("owner.homeBaseKabulHint")
      : t("owner.homeBaseKandaharHint");

  useEffect(() => {
    if (driver) reset(getEditDriverDefaults(driver));
  }, [driver, reset]);

  const onInvalid = (errors: FieldErrors<EditDriverFormValues>) => {
    if (errors.name) {
      showToast("error", t("owner.nameRequired"), t("owner.nameRequiredBody"));
    } else if (errors.phone) {
      showToast("error", t("owner.phoneRequired"), t("owner.phoneRequiredBody"));
    } else if (errors.email) {
      showToast("error", t("owner.email"), t("owner.emailInvalid"));
    }
  };

  const onSubmit = async (formValues: EditDriverFormValues) => {
    showLoading(t("owner.saveChanges"));
    try {
      await updateDriver.mutateAsync(toUpdateDriverInput(id, formValues));
      dismissLoading();
      showToast("success", t("owner.driverUpdated"), t("owner.driverUpdatedSub", { name: formValues.name.trim() }));
      router.back();
    } catch {
      dismissLoading();
      showToast("error", t("owner.couldNotUpdate"), t("owner.tryAgain"));
    }
  };

  if (isLoading) {
    return (
      <Screen contentClassName="pb-8">
        <AppHeader title={t("owner.editDriverTitle")} />
        <OwnerDriverProfileSkeleton />
      </Screen>
    );
  }

  if (!driver) {
    return (
      <Screen contentClassName="pb-8">
        <AppHeader title={t("owner.editDriverTitle")} />
        <EmptyState
          icon="person-off"
          title={t("owner.driverNotFound")}
          description={t("owner.driverNotFoundBody")}
          actionLabel={t("owner.driversTitle")}
          onAction={() => router.replace("/owner/drivers")}
        />
      </Screen>
    );
  }

  return (
    <Screen
      scroll={false}
      footer={
        <View className="flex-row gap-2.5 px-4 py-3 bg-mainBack border-t border-border">
          <AppButton
            label={t("owner.cancel")}
            variant="secondary"
            className="flex-1"
            onPress={() => router.back()}
          />
          <AppButton
            label={t("owner.saveChanges")}
            className="flex-[1.5]"
            loading={updateDriver.isPending || isSubmitting}
            onPress={handleSubmit(onSubmit, onInvalid)}
          />
        </View>
      }
    >
      <AppHeader title={t("owner.editDriverTitle")} subtitle={driver.name} />

      <KeyboardAwareScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        bottomOffset={24}
        contentContainerClassName="px-4 pb-8 gap-3"
      >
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
      </KeyboardAwareScrollView>
    </Screen>
  );
}
