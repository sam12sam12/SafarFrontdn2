import { zodResolver } from "@hookform/resolvers/zod";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { Controller, type FieldErrors, useForm } from "react-hook-form";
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
import { Toggle } from "@/components/ui/Toggle";
import type { City } from "@/lib/db/types";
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
    }
  };

  const onSubmit = async (values: AddDriverFormValues) => {
    showLoading(t("owner.addingChauffeur"));
    try {
      await addDriver.mutateAsync(toAddDriverInput(values));
      dismissLoading();
      showToast("success", t("owner.driverAdded"), t("owner.driverAddedSub", { name: values.name.trim() }));
      if (values.invite) {
        showToast("success", t("owner.smsSent"), t("owner.smsSentSub", { phone: values.phone.trim() }));
      }
      router.back();
    } catch {
      dismissLoading();
      showToast("error", t("owner.couldNotAddDriver"), t("owner.tryAgain"));
    }
  };

  return (
    <Screen
      scroll={false}
      contentClassName="pb-8"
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
      <View className="flex-row items-center gap-3 px-4 pt-3 pb-4">
        <Ripple
          onPress={() => router.back()}
          accessibilityLabel={t("common.close")}
          className="w-10 h-10 rounded-full bg-card border border-border items-center justify-center"
        >
          <Icon name="close" size={19} color={colors.text} />
        </Ripple>
      </View>

      <KeyboardAwareScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        bottomOffset={24}
        contentContainerClassName="px-4 pb-8"
      >
        <Text className="text-3xl font-bold text-text">{t("owner.addDriverTitle")}</Text>
        <Text className="text-base text-secText mt-1">{t("owner.addDriverSub")}</Text>

        <View className="items-center mt-5 gap-2">
          <Controller
            control={control}
            name="photo"
            render={({ field }) => (
              <Ripple
                onPress={() => pickPhoto(field.onChange)}
                accessibilityLabel={t("owner.addPhoto")}
                className="w-24 h-24 rounded-full border border-dashed border-primaryBorder bg-primarySoft items-center justify-center overflow-hidden"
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
        </View>

        <View className="gap-3 mt-5">
          <Card className="gap-3">
            <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted">
              {t("owner.personalDetails")}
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
              name="fatherName"
              render={({ field }) => (
                <Field
                  label={t("owner.fatherName")}
                  placeholder={t("owner.fatherNamePlaceholder")}
                  value={field.value ?? ""}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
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
              name="tazkira"
              render={({ field }) => (
                <Field
                  label={t("owner.tazkiraNumber")}
                  placeholder={t("owner.tazkiraPlaceholder")}
                  value={field.value ?? ""}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            />
          </Card>

          <Card className="gap-3">
            <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted">
              {t("owner.licencePermits")}
            </Text>
            <Controller
              control={control}
              name="licenceNo"
              render={({ field }) => (
                <Field
                  label={t("owner.licenceNumber")}
                  placeholder={t("owner.licenceNumber")}
                  value={field.value ?? ""}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            />
            <View className="flex-row gap-2.5">
              <Controller
                control={control}
                name="licenceExpiry"
                render={({ field }) => (
                  <Field
                    className="flex-1"
                    label={t("owner.licenceExpires")}
                    placeholder="mm/dd/yyyy"
                    value={field.value ?? ""}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    right={<Icon name="calendar-today" size={16} color={colors.muted} />}
                  />
                )}
              />
              <Controller
                control={control}
                name="permitExpiry"
                render={({ field }) => (
                  <Field
                    className="flex-1"
                    label={t("owner.permitExpires")}
                    placeholder="mm/dd/yyyy"
                    value={field.value ?? ""}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    right={<Icon name="calendar-today" size={16} color={colors.muted} />}
                  />
                )}
              />
            </View>
            <View className="flex-row gap-2.5">
              {[
                { icon: "file-upload" as const, label: t("owner.photoLicence") },
                { icon: "file-upload" as const, label: t("owner.photoTazkira") },
              ].map((box) => (
                <Ripple
                  key={box.label}
                  onPress={() => showToast("info", box.label, t("owner.documentsHint"))}
                  accessibilityLabel={box.label}
                  className="flex-1 items-center gap-1 rounded-base border border-dashed border-primaryBorder py-4"
                >
                  <Icon name={box.icon} size={18} color={colors.primary} />
                  <Text className="text-2xs font-semibold text-primary">{box.label}</Text>
                </Ripple>
              ))}
            </View>
            <Text className="text-2xs text-muted">{t("owner.docsReminder")}</Text>
          </Card>

          <Card className="gap-3">
            <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted">
              {t("owner.workSection")}
            </Text>
            <Text className="text-base-lg font-semibold text-text">{t("owner.homeBase")}</Text>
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

            <Text className="text-base-lg font-semibold text-text">{t("owner.car")}</Text>
            <Ripple
              onPress={() => showToast("info", t("owner.car"), t("owner.noCarHint", { count: 10 }))}
              accessibilityLabel={t("owner.car")}
              className="flex-row items-center justify-between rounded-base bg-elevated border border-border px-3 py-3"
            >
              <Text className="text-base-lg text-secText">{t("owner.noCarBackup")}</Text>
              <Icon name="expand-more" size={20} color={colors.muted} />
            </Ripple>
            <Text className="text-2xs text-muted">{t("owner.noCarHint", { count: 10 })}</Text>

            <Controller
              control={control}
              name="pay"
              render={({ field }) => (
                <Field
                  label={t("owner.payPerTrip")}
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  keyboardType="number-pad"
                  right={<Text className="text-sm font-semibold text-muted">{t("owner.payPerTripHint")}</Text>}
                />
              )}
            />
          </Card>

          <Card className="gap-3">
            <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted">
              {t("owner.emergencySection")}
            </Text>
            <View className="flex-row gap-2.5">
              <Controller
                control={control}
                name="emergencyName"
                render={({ field }) => (
                  <Field
                    className="flex-1"
                    label={t("owner.nameRelation")}
                    placeholder={t("owner.nameRelationPlaceholder")}
                    value={field.value ?? ""}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                  />
                )}
              />
              <Controller
                control={control}
                name="emergencyPhone"
                render={({ field }) => (
                  <Field
                    className="flex-1"
                    label={t("owner.phone")}
                    placeholder={t("owner.phonePlaceholder")}
                    value={field.value ?? ""}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    keyboardType="phone-pad"
                  />
                )}
              />
            </View>
          </Card>

          <Card className="gap-2.5">
            <View className="flex-row items-center gap-3">
              <View className="flex-1">
                <Text className="text-base-lg font-bold text-text">{t("owner.sendSmsInvite")}</Text>
                <Text className="text-sm text-secText mt-0.5">{t("owner.sendSmsInviteSub")}</Text>
              </View>
              <Controller
                control={control}
                name="invite"
                render={({ field }) => (
                  <Toggle
                    value={field.value}
                    onChange={field.onChange}
                    accessibilityLabel={t("owner.sendSmsInvite")}
                  />
                )}
              />
            </View>
            <View className="rounded-base bg-disable px-3 py-2.5">
              <Text className="text-base text-secText leading-5">{t("owner.smsPreview")}</Text>
            </View>
          </Card>
        </View>
      </KeyboardAwareScrollView>
    </Screen>
  );
}
