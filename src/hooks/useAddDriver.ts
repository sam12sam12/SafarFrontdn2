import { zodResolver } from "@hookform/resolvers/zod";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { type FieldErrors, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

import {
  type AddDriverFormValues,
  getAddDriverDefaults,
  toAddDriverInput,
  useAddDriverSchema,
} from "@/Schemas/addDriverSchema";
import { showToast } from "@/components/ui/Toast";
import { useHasChanges } from "@/hooks/useHasChanges";
import { apiErrorMessage } from "@/lib/api/client";
import { useAddDriverMutation } from "@/lib/queries/driversQueries";
import { dismissLoading, showLoading } from "@/Stores/useLoadingStore";

export function useAddDriver() {
  const router = useRouter();
  const { t } = useTranslation();
  const addDriver = useAddDriverMutation();
  const schema = useAddDriverSchema();

  const {
    control,
    handleSubmit,
    formState: { defaultValues },
  } = useForm<AddDriverFormValues>({
    resolver: zodResolver(schema),
    defaultValues: getAddDriverDefaults(),
  });

  const values = useWatch({ control });
  const hasChanges = useHasChanges(values, defaultValues);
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
      if (router.canGoBack()) router.back();
      else router.replace("/owner/drivers");
    } catch (error) {
      dismissLoading();
      // A duplicate email or a number the API refuses explains itself; the
      // generic line is only the fallback.
      showToast("error", t("owner.couldNotAddDriver"), apiErrorMessage(error));
    }
  };

  return {
    t,
    router,
    control,
    baseHint,
    hasChanges,
    isPending: addDriver.isPending,
    pickPhoto,
    submit: handleSubmit(onSubmit, onInvalid),
  };
}

export type AddDriverScreen = ReturnType<typeof useAddDriver>;
