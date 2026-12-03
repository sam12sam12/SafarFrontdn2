import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import { useState } from "react";
import { type FieldErrors, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import {
  getScheduleTripDefaults,
  type ScheduleTripFormValues,
  toScheduleTripInput,
  useScheduleTripSchema,
} from "@/Schemas/scheduleTripSchema";
import ScheduleTripForm from "@/components/owner/ScheduleTripForm";
import { AppButton } from "@/components/ui/AppButton";
import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import { Screen } from "@/components/ui/Screen";
import { showToast } from "@/components/ui/Toast";
import type { City } from "@/lib/api/types";
import { formatTripDate } from "@/lib/dates";
import { useScheduleTrip } from "@/lib/queries/tripsQueries";
import { dismissLoading, showLoading } from "@/Stores/useLoadingStore";
import { colors } from "@/utils/theme";

const LAST_STEP = 3;

export default function ScheduleTripScreen() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const schedule = useScheduleTrip();
  const schema = useScheduleTripSchema();
  const [step, setStep] = useState(1);

  const { control, handleSubmit, setValue, trigger } = useForm<ScheduleTripFormValues>({
    resolver: zodResolver(schema),
    defaultValues: getScheduleTripDefaults(t),
  });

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
      router.back();
    } catch {
      dismissLoading();
      showToast("error", t("owner.couldNotPublish"), t("owner.tryAgain"));
    }
  };

  return (
    <Screen scroll={false}>
      <View className="flex-row items-center gap-3 px-4 pt-3 pb-1">
        <Ripple
          onPress={goBack}
          accessibilityLabel={step === 1 ? t("common.close") : t("owner.backStep")}
          className="w-10 h-10 rounded-full bg-card border border-border items-center justify-center"
        >
          <Icon
            name={step === 1 ? "close" : "arrow-back"}
            size={19}
            color={colors.text}
          />
        </Ripple>
        <View className="flex-1">
          <Text className="text-xl font-bold text-text">{t("owner.scheduleTitle")}</Text>
          <Text className="text-sm text-secText mt-0.5">{t("owner.scheduleSubtitle")}</Text>
        </View>
      </View>

      <ScheduleTripForm control={control} setValue={setValue} activeStep={step} />

      <View className="flex-row gap-2.5 border-t border-border bg-mainBack px-4 py-3">
        {step > 1 ? (
          <AppButton
            className="flex-1"
            label={t("owner.backStep")}
            variant="secondary"
            icon="arrow-back"
            onPress={() => setStep(step - 1)}
            disabled={schedule.isPending}
          />
        ) : null}
        {step < LAST_STEP ? (
          <AppButton
            className={step > 1 ? "flex-[2]" : "flex-1"}
            label={t("owner.nextStep")}
            icon="arrow-forward"
            iconPosition="right"
            onPress={goNext}
          />
        ) : (
          <AppButton
            className="flex-[2]"
            label={t("owner.scheduleSubmit")}
            icon="check"
            iconPosition="left"
            loading={schedule.isPending}
            onPress={handleSubmit(onSubmit, onInvalid)}
          />
        )}
      </View>
    </Screen>
  );
}
