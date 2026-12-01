import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import { useEffect } from "react";
import { Controller, type FieldErrors, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import {
  type EditDriverFormValues,
  getEditDriverDefaults,
  toUpdateDriverInput,
  useEditDriverSchema,
} from "@/Schemas/editDriverSchema";
import { DriverProfileSkeleton } from "@/components/skeletons/DriverSkeletons";
import { AppButton } from "@/components/ui/AppButton";
import { AppHeader } from "@/components/ui/AppHeader";
import { Card } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import { Screen } from "@/components/ui/Screen";
import { showToast } from "@/components/ui/Toast";
import { DRIVER_ID } from "@/lib/driverSession";
import { useDriver, useUpdateDriver } from "@/lib/queries/driversQueries";
import { dismissLoading, showLoading } from "@/Stores/useLoadingStore";

export default function DriverEditProfileScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const driverQuery = useDriver(DRIVER_ID);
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

  // The query usually resolves after mount — seed the form with the real
  // record once it lands.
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

  const onSubmit = async (values: EditDriverFormValues) => {
    showLoading(t("editProfile.saving"));
    try {
      await updateDriver.mutateAsync({
        ...toUpdateDriverInput(DRIVER_ID, values),
        base: driver?.base ?? values.base,
      });
      dismissLoading();
      showToast("success", t("driver.saved"), t("driver.savedSub"));
      router.back();
    } catch {
      dismissLoading();
      showToast("error", t("driver.saveFailed"), t("driver.saveFailedSub"));
    }
  };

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
      <AppHeader title={t("driver.editProfile")} subtitle={t("driver.editProfileSub")} />

      {isLoading || !driver ? (
        <DriverProfileSkeleton />
      ) : (
        <KeyboardAwareScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          bottomOffset={24}
          contentContainerClassName="px-4 pb-8 gap-3"
        >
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
        </KeyboardAwareScrollView>
      )}
    </Screen>
  );
}
