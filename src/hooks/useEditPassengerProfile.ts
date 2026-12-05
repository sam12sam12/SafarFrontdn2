import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

import {
  type EditProfileFormValues,
  getEditProfileDefaults,
  toUpdateProfileInput,
  useEditProfileSchema,
} from "@/Schemas/editProfileSchema";
import { showToast } from "@/components/ui/Toast";
import { useHasChanges } from "@/hooks/useHasChanges";
import { useProfileQuery, useUpdateProfileMutation } from "@/lib/queries/statsQueries";
import { dismissLoading, showLoading } from "@/Stores/useLoadingStore";

export function useEditPassengerProfile() {
  const router = useRouter();
  const { t } = useTranslation();
  const profileQuery = useProfileQuery();
  const { data: profile, isLoading } = profileQuery;
  const updateProfile = useUpdateProfileMutation();
  const schema = useEditProfileSchema();

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting, defaultValues },
  } = useForm<EditProfileFormValues>({
    resolver: zodResolver(schema),
    defaultValues: getEditProfileDefaults(profile),
  });

  const values = useWatch({ control });
  const hasChanges = useHasChanges(values, defaultValues);

  // Seed exactly once, when the real profile first arrives. Re-seeding on
  // every new `profile` object would let any background refetch (focus,
  // reconnect) overwrite what the user has typed with the server's copy.
  const seeded = useRef(false);
  useEffect(() => {
    if (!profile || seeded.current) return;
    reset(getEditProfileDefaults(profile));
    seeded.current = true;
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

  return {
    t,
    profile,
    isLoading,
    profileQuery,
    control,
    hasChanges,
    isSubmitting,
    isPending: updateProfile.isPending,
    submit: handleSubmit(onSubmit, showValidationToast),
  };
}

export type EditPassengerProfileScreen = ReturnType<typeof useEditPassengerProfile>;
