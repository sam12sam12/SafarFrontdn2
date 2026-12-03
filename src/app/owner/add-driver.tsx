import { zodResolver } from "@hookform/resolvers/zod";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { Controller, type FieldErrors, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import {
  type AddDriverFormValues,
  getAddDriverDefaults,
  toAddDriverInput,
  useAddDriverSchema,
} from "@/Schemas/addDriverSchema";
import { AppButton } from "@/components/ui/AppButton";
import { Card } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import { Screen } from "@/components/ui/Screen";
import { Segmented } from "@/components/ui/Segmented";
import { showToast } from "@/components/ui/Toast";
import type { City } from "@/lib/api/types";
import { useAddDriver } from "@/lib/queries/driversQueries";
import { dismissLoading, showLoading } from "@/Stores/useLoadingStore";
import { colors } from "@/utils/theme";

export default function AddDriverScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const addDriver = useAddDriver();
  const schema = useAddDriverSchema();

  const { control, handleSubmit } = useForm<AddDriverFormValues>({
    resolver: zodResolver(schema),
    defaultValues: getAddDriverDefaults(),
  });

  const values = useWatch({ control });
  const baseHint =
    values.base === "Kabul"
      ? t("owner.homeBaseKabulHint")
      : t("owner.homeBaseKandaharHint");

  const pickPhoto = async (onChange: (uri: string) => void) => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });
      if (!result.canceled && result.assets[0]) onChange(result.assets[0].uri);
    } catch {
      showToast("error", t("owner.addPhoto"), t("owner.tryAgain"));
    }
  };

  const onInvalid = (errors: FieldErrors<AddDriverFormValues>) => {
    if (errors.name) {
      showToast("error", t("owner.nameRequired"), t("owner.nameRequiredBody"));
    } else if (errors.phone) {
      showToast("error", t("owner.phoneRequired"), t("owner.phoneRequiredBody"));
    } else if (errors.email) {
      showToast("error", t("owner.email"), t("owner.emailInvalid"));
    }
  };

  const onSubmit = async (formValues: AddDriverFormValues) => {
    showLoading(t("owner.addingChauffeur"));
    try {
      const input = toAddDriverInput(formValues);
      await addDriver.mutateAsync(input);
      dismissLoading();
      showToast(
        "success",
        t("owner.driverAdded"),
        t("owner.driverInviteSent", { email: input.email }),
      );
      router.back();
    } catch {
      dismissLoading();
      showToast("error", t("owner.couldNotAddDriver"), t("owner.tryAgain"));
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
            label={t("owner.addDriverSubmit")}
            className="flex-[1.5]"
            loading={addDriver.isPending}
            onPress={handleSubmit(onSubmit, onInvalid)}
          />
        </View>
      }
    >
      <View className="flex-row items-center gap-3 px-4 pt-3 pb-3">
        <Ripple
          onPress={() => router.back()}
          accessibilityLabel={t("common.close")}
          className="w-10 h-10 rounded-full bg-card border border-border items-center justify-center"
        >
          <Icon name="close" size={19} color={colors.text} />
        </Ripple>
        <View className="flex-1">
          <Text className="text-xl font-bold text-text">{t("owner.addDriverTitle")}</Text>
          <Text className="text-sm text-secText mt-0.5">{t("owner.addDriverSub")}</Text>
        </View>
      </View>

      <KeyboardAwareScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        bottomOffset={24}
        contentContainerClassName="px-4 pb-8 gap-3"
      >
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
                    <Text className="text-2xs font-bold text-primary mt-1">
                      {t("owner.addPhoto")}
                    </Text>
                  </>
                )}
              </Ripple>
            )}
          />
          <Text className="text-sm text-secText text-center">{t("owner.addPhotoHint")}</Text>
        </Card>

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
          <Text className="text-base-lg font-semibold text-text">
            {t("owner.homeStation")}
          </Text>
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
      </KeyboardAwareScrollView>
    </Screen>
  );
}
