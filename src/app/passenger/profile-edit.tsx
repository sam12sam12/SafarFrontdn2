import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { RefreshControl, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useCSSVariable } from "uniwind";

import {
  type EditProfileFormValues,
  getEditProfileDefaults,
  toUpdateProfileInput,
  useEditProfileSchema,
} from "@/Schemas/editProfileSchema";
import { ProfileSkeleton } from "@/components/skeletons/PassengerSkeletons";
import { AppButton } from "@/components/ui/AppButton";
import { AppHeader } from "@/components/ui/AppHeader";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import { Screen } from "@/components/ui/Screen";
import { showToast } from "@/components/ui/Toast";
import { useProfile, useUpdateProfile } from "@/lib/queries/statsQueries";
import { dismissLoading, showLoading } from "@/Stores/useLoadingStore";

export default function EditProfileScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const [primary, card] = useCSSVariable(["--color-primary", "--color-card"]) as string[];
  const profileQuery = useProfile();
  const { data: profile, isLoading } = profileQuery;
  const updateProfile = useUpdateProfile();
  const schema = useEditProfileSchema();

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<EditProfileFormValues>({
    resolver: zodResolver(schema),
    defaultValues: getEditProfileDefaults(profile),
  });

  // defaultValues are captured once at mount, before the profile query may
  // have resolved — reset for real once the actual profile arrives.
  useEffect(() => {
    if (profile) reset(getEditProfileDefaults(profile));
  }, [profile, reset]);

  const showValidationToast = () => {
    showToast("error", t("editProfile.nameRequired"), t("editProfile.nameRequiredSub"));
  };

  const onSubmit = async (values: EditProfileFormValues) => {
    showLoading(t("editProfile.saving"));
    try {
      await updateProfile.mutateAsync(toUpdateProfileInput(values));
      dismissLoading();
      showToast("success", t("editProfile.saved"), t("editProfile.savedSub"));
      router.back();
    } catch {
      dismissLoading();
      showToast("error", t("editProfile.saveFailed"), t("editProfile.saveFailedSub"));
    }
  };

  return (
    <Screen scroll={false} contentClassName="pb-8">
      <AppHeader title={t("editProfile.title")} />

      {isLoading ? (
        <ProfileSkeleton />
      ) : (
        <KeyboardAwareScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          bottomOffset={24}
          contentContainerClassName="px-4 pb-8"
          refreshControl={
            <RefreshControl
              refreshing={profileQuery.isRefetching}
              onRefresh={() => {
                profileQuery.refetch();
              }}
              tintColor={primary}
              colors={[primary]}
              progressBackgroundColor={card}
            />
          }
        >
          <Card>
            <View className="items-center">
              <Avatar
                initials={profile?.initials ?? "AP"}
                photo={require("@/assets/images/passenger.jpg")}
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

          <AppButton
            className="mt-4"
            label={t("editProfile.save")}
            icon="check"
            loading={updateProfile.isPending || isSubmitting}
            onPress={handleSubmit(onSubmit, showValidationToast)}
          />
        </KeyboardAwareScrollView>
      )}
    </Screen>
  );
}
