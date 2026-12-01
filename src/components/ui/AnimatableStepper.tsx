import { timingTransition } from "@/utils/helpers/motiTransitions";
import { MotiView } from "moti";
import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { useCSSVariable } from "uniwind";
import AnimatedTabPanels, { AnimatedTabPanelItem } from "./AnimatedTabPanels";

export interface StepperStep<T extends string | number>
  extends AnimatedTabPanelItem<T> {
  label: string;
}

interface Props<T extends string | number> {
  steps: StepperStep<T>[];
  activeStep: T;
}

/** a numbered multi-step form's progress bar + step label, paired with the
 * same sliding content AnimatedTabPanels gives any tab switcher — one
 * component instead of wiring a separate step indicator and content slider
 * by hand per form. Fills the remaining screen below wherever it's placed,
 * since that's what every step-based form wants.
 *
 * Purely presentational and driven by `activeStep` — the screen still owns
 * step state, per-step validation, and the back/next handlers, same as any
 * Form screen owns useForm() rather than the Form component itself. */
export default function AnimatableStepper<T extends string | number>({
  steps,
  activeStep,
}: Props<T>) {
  const { t } = useTranslation();
  const primary = useCSSVariable("--color-primary") as string;
  const secBorder = useCSSVariable("--color-secBorder") as string;
  const activeIndex = steps.findIndex((step) => step.key === activeStep);
  const currentNumber = activeIndex + 1;

  return (
    <View className="flex-1">
      <View className="px-4 pb-3 pt-4">
        <View className="flex-row gap-x-2">
          {steps.map((step, index) => (
            <MotiView
              key={step.key}
              className="flex-1 h-1.5 rounded-full"
              animate={{
                backgroundColor: index < currentNumber ? primary : secBorder,
              }}
              transition={timingTransition(200)}
            />
          ))}
        </View>
        <View className="flex-row items-center justify-between mt-2.5">
          <Text className="text-base-lg font-bold text-text">
            {steps?.[activeIndex]?.label}
          </Text>
          <Text className="text-sm text-secText">
            {t("common.stepOf", {
              current: currentNumber,
              total: steps.length,
            })}
          </Text>
        </View>
      </View>

      <View className="flex-1 pt-2">
        <AnimatedTabPanels tabs={steps} activeTab={activeStep} style={{ flex: 1 }} />
      </View>
    </View>
  );
}
