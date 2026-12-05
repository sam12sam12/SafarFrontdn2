import { View } from "react-native";

import ScheduleTripForm from "@/components/owner/ScheduleTripForm";
import { ScheduleTripHeader } from "@/components/screensSections/OwnerScheduleSections/ScheduleTripHeader";
import { AppButton } from "@/components/ui/AppButton";
import { Screen } from "@/components/ui/Screen";
import { LAST_STEP, useScheduleTrip } from "@/hooks/useScheduleTrip";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";

export default function ScheduleTripScreen() {
  const screen = useScheduleTrip();
  const { t, step, setStep, control, setValue } = screen;
  const guard = useUnsavedChangesGuard(screen.hasChanges);

  return (
    <Screen scroll={false}>
      <ScheduleTripHeader screen={screen} onExit={guard.guardBack} />

      <ScheduleTripForm control={control} setValue={setValue} activeStep={step} />

      <View className="flex-row gap-2.5 border-t border-border bg-mainBack px-4 py-3">
        {step > 1 ? (
          <AppButton
            className="flex-1"
            label={t("owner.backStep")}
            variant="secondary"
            icon="arrow-back"
            onPress={() => setStep(step - 1)}
            disabled={screen.isPending}
          />
        ) : null}
        {step < LAST_STEP ? (
          <AppButton
            className={step > 1 ? "flex-[2]" : "flex-1"}
            label={t("owner.nextStep")}
            icon="arrow-forward"
            iconPosition="right"
            onPress={screen.goNext}
          />
        ) : (
          <AppButton
            className="flex-[2]"
            label={t("owner.scheduleSubmit")}
            icon="check"
            iconPosition="left"
            loading={screen.isPending}
            onPress={screen.submit}
          />
        )}
      </View>
      {guard.DiscardGuardModal}
    </Screen>
  );
}
