import { Controller } from "react-hook-form";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import { RateStarsCard } from "@/components/screensSections/RateTripSections/RateStarsCard";
import { TripDetailsSkeleton } from "@/components/skeletons/PassengerSkeletons";
import { AppButton } from "@/components/ui/AppButton";
import { AppHeader } from "@/components/ui/AppHeader";
import { Field } from "@/components/ui/Field";
import { Screen } from "@/components/ui/Screen";
import { useRateTrip } from "@/hooks/useRateTrip";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";

export default function RateTripScreen() {
  const screen = useRateTrip();
  const { t, control, loading } = screen;
  const guard = useUnsavedChangesGuard(screen.hasChanges);

  return (
    <Screen scroll={false} contentClassName="pb-8">
      <AppHeader title={t("rate.title")} onBack={guard.guardBack} />

      {loading ? (
        <TripDetailsSkeleton />
      ) : (
        <KeyboardAwareScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          bottomOffset={24}
          contentContainerClassName="px-4 pb-8"
        >
          <RateStarsCard screen={screen} />

          <Controller
            control={control}
            name="review"
            render={({ field }) => (
              <Field
                className="mt-3"
                label={t("rate.review")}
                placeholder={t("rate.reviewPlaceholder")}
                value={field.value ?? ""}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                multiline
              />
            )}
          />

          <AppButton
            className="mt-4"
            label={t("rate.submit")}
            icon="send"
            loading={screen.isPending || screen.isSubmitting}
            onPress={screen.submit}
          />
        </KeyboardAwareScrollView>
      )}

      {guard.DiscardGuardModal}
    </Screen>
  );
}
