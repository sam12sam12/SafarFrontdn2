import type { Control, UseFormSetValue } from "react-hook-form";
import { useTranslation } from "react-i18next";

import type { ScheduleTripFormValues } from "@/Schemas/scheduleTripSchema";
import AnimatableStepper from "@/components/ui/AnimatableStepper";
import DriverCarStep from "./ScheduleFormSections/DriverCarStep";
import PickupStep from "./ScheduleFormSections/PickupStep";
import RouteTimeStep from "./ScheduleFormSections/RouteTimeStep";

type Props = {
  control: Control<ScheduleTripFormValues>;
  setValue: UseFormSetValue<ScheduleTripFormValues>;
  /** 1-based, matching AnimatableStepper's own numbering. */
  activeStep: number;
};

/** Presentational shell of the schedule form: Bazar56's AnimatableStepper
 * pairs the number rail with the sliding content, one panel per step. The
 * screen still owns useForm, per-step validation and the footer buttons. */
export default function ScheduleTripForm({ control, setValue, activeStep }: Props) {
  const { t } = useTranslation();

  return (
    <AnimatableStepper
      activeStep={activeStep}
      steps={[
        {
          key: 1,
          label: t("owner.wzTrip"),
          content: <RouteTimeStep control={control} setValue={setValue} />,
        },
        { key: 2, label: t("owner.wzDriver"), content: <DriverCarStep control={control} /> },
        { key: 3, label: t("owner.wzPickup"), content: <PickupStep control={control} /> },
      ]}
    />
  );
}
