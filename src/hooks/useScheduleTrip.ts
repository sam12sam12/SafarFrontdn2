import { zodResolver } from "@hookform/resolvers/zod";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { type FieldErrors, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

import {
  getScheduleTripDefaults,
  type ScheduleTripFormValues,
  toScheduleTripInput,
  useScheduleTripSchema,
} from "@/Schemas/scheduleTripSchema";
import { showToast } from "@/components/ui/Toast";
import { useHasChanges } from "@/hooks/useHasChanges";
import type { City } from "@/lib/api/types";
import { formatTripDate } from "@/lib/dates";
import { useScheduleTripMutation } from "@/lib/queries/tripsQueries";
import { dismissLoading, showLoading } from "@/Stores/useLoadingStore";

export const LAST_STEP = 3;

export function useScheduleTrip() {
  const router = useRouter();
  const { driverId } = useLocalSearchParams<{ driverId?: string }>();
  const { t, i18n } = useTranslation();
  const schedule = useScheduleTripMutation();
  const schema = useScheduleTripSchema();
  const [step, setStep] = useState(1);

  const {
    control,
    handleSubmit,
    setValue,
    trigger,
    formState: { defaultValues },
  } = useForm<ScheduleTripFormValues>({
    resolver: zodResolver(schema),
    defaultValues: getScheduleTripDefaults(t),
  });

  const values = useWatch({ control });
  const hasChanges = useHasChanges(values, defaultValues);

  // Opening "Give trip" from a driver profile carries the driver into the
  // form, so the owner does not have to pick the same person twice.
  useEffect(() => {
    if (driverId) setValue("driverId", driverId, { shouldValidate: true });
  }, [driverId, setValue]);

  const cityName = (city: City) => t(`common.${city.toLowerCase()}`);

  const goBack = () => (step === 1 ? router.back() : setStep(step - 1));

  const goNext = async () => {
    if (step === 1) {
      const ok = await trigger(["price", "frontSeat", "date", "departTime"]);
      if (!ok) {
        showToast("error", t("owner.checkFare"), t("owner.checkFareBody"));
        return;
      }
    }
    if (step === 2) {
      const ok = await trigger("driverId");
      if (!ok) {
        showToast("error", t("owner.driverRequired"), t("owner.driverRequiredBody"));
        return;
      }
    }
    setStep(Math.min(step + 1, LAST_STEP));
  };

  const onInvalid = (errors: FieldErrors<ScheduleTripFormValues>) => {
    if (errors.driverId) {
      showToast("error", t("owner.driverRequired"), t("owner.driverRequiredBody"));
    } else if (errors.price) {
      showToast("error", t("owner.checkFare"), t("owner.checkFareBody"));
    } else {
      showToast("error", t("owner.locationRequired"), t("owner.sectionPickup"));
    }
  };

  const onSubmit = async (formValues: ScheduleTripFormValues) => {
    showLoading(t("owner.publishing"));
    try {
      await schedule.mutateAsync(toScheduleTripInput(formValues));
      dismissLoading();
      showToast(
        "success",
        t("owner.tripPublished"),
        `${cityName(formValues.from)} → ${cityName(formValues.to)} · ${formatTripDate(formValues.date, i18n.language)} ${formValues.departTime} ${formValues.departPeriod}`,
      );
      // Deep-linking straight to the form leaves no history to pop.
      if (router.canGoBack()) router.back();
      else router.replace("/owner");
    } catch {
      dismissLoading();
      showToast("error", t("owner.couldNotPublish"), t("owner.tryAgain"));
    }
  };

  return {
    t,
    step,
    setStep,
    control,
    setValue,
    goBack,
    goNext,
    hasChanges,
    isPending: schedule.isPending,
    submit: handleSubmit(onSubmit, onInvalid),
  };
}

export type ScheduleTripScreen = ReturnType<typeof useScheduleTrip>;
