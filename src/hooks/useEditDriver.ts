import { zodResolver } from "@hookform/resolvers/zod";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import { type FieldErrors, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

import {
  type EditDriverFormValues,
  getEditDriverDefaults,
  toUpdateDriverInput,
  useEditDriverSchema,
} from "@/Schemas/editDriverSchema";
import { showToast } from "@/components/ui/Toast";
import { useHasChanges } from "@/hooks/useHasChanges";
import { useDriverQuery, useUpdateDriverMutation } from "@/lib/queries/driversQueries";
import { dismissLoading, showLoading } from "@/Stores/useLoadingStore";

export function useEditDriver() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t } = useTranslation();
  const driverQuery = useDriverQuery(id);
  const { data: driver } = driverQuery;
  const updateDriver = useUpdateDriverMutation();
  const schema = useEditDriverSchema();

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting, defaultValues },
  } = useForm<EditDriverFormValues>({
    resolver: zodResolver(schema),
    defaultValues: getEditDriverDefaults(driver),
  });

  const values = useWatch({ control });
  const hasChanges = useHasChanges(values, defaultValues);
  const baseHint =
    values.base === "Kabul"
      ? t("owner.homeBaseKabulHint")
      : t("owner.homeBaseKandaharHint");

  // Seed once: a background refetch must never overwrite unsaved edits.
  const seeded = useRef(false);
  useEffect(() => {
    if (!driver || seeded.current) return;
    reset(getEditDriverDefaults(driver));
    seeded.current = true;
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
      showToast(
        "success",
        t("owner.driverUpdated"),
        t("owner.driverUpdatedSub", { name: formValues.name.trim() }),
      );
      router.back();
    } catch {
      dismissLoading();
      showToast("error", t("owner.couldNotUpdate"), t("owner.tryAgain"));
    }
  };

  return {
    t,
    router,
    driver,
    driverQuery,
    isLoading: driverQuery.isLoading,
    control,
    baseHint,
    hasChanges,
    isSubmitting,
    isPending: updateDriver.isPending,
    submit: handleSubmit(onSubmit, onInvalid),
  };
}

export type EditDriverScreen = ReturnType<typeof useEditDriver>;
