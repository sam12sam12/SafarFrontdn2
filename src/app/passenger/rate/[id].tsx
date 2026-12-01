import { zodResolver } from "@hookform/resolvers/zod";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import {
  getRateTripDefaults,
  type RateTripFormValues,
  toRateBookingInput,
  useRateTripSchema,
} from "@/Schemas/rateTripSchema";
import { TripDetailsSkeleton } from "@/components/skeletons/PassengerSkeletons";
import { AppButton } from "@/components/ui/AppButton";
import { AppHeader } from "@/components/ui/AppHeader";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import { Screen } from "@/components/ui/Screen";
import { showToast } from "@/components/ui/Toast";
import { useBooking, useRateBooking } from "@/lib/queries/bookingsQueries";
import { useDriver } from "@/lib/queries/driversQueries";
import { useTrip } from "@/lib/queries/tripsQueries";
import { cn } from "@/utils/cn";
import { colors } from "@/utils/theme";

const STARS = [1, 2, 3, 4, 5];

export default function RateTripScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const bookingQuery = useBooking(id);
  const { data: booking } = bookingQuery;
  const { data: trip } = useTrip(booking?.tripId);
  const { data: driver } = useDriver(trip?.driverId);
  const rateBooking = useRateBooking();
  const schema = useRateTripSchema();

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<RateTripFormValues>({
    resolver: zodResolver(schema),
    defaultValues: getRateTripDefaults(booking),
  });

  // defaultValues are captured once at mount, before the booking query may
  // have resolved — reset for real once the actual booking arrives.
  useEffect(() => {
    if (booking) reset(getRateTripDefaults(booking));
  }, [booking, reset]);

  const showValidationToast = () => {
    showToast("warning", t("rate.pickStars"), t("rate.pickStarsSub"));
  };

  const onSubmit = (values: RateTripFormValues) => {
    rateBooking.mutate(toRateBookingInput(id, values), {
      onSuccess: () => {
        showToast("success", t("rate.saved"), t("rate.savedSub"));
        router.back();
      },
    });
  };

  return (
    <Screen scroll={false} contentClassName="pb-8">
      <AppHeader title={t("rate.title")} />

      {bookingQuery.isLoading || !booking ? (
        <TripDetailsSkeleton />
      ) : (
        <KeyboardAwareScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          bottomOffset={24}
          contentContainerClassName="px-4 pb-8"
        >
          <Card className="items-center">
            <Avatar
              initials={driver?.initials ?? "AP"}
              photo={driver?.photo}
              size="lg"
              verified={Boolean(driver)}
            />
            <Text className="text-lg font-bold text-text mt-3">
              {driver?.name ?? t("common.highwayCaptain")}
            </Text>
            <Text className="text-sm text-secText mt-1">
              {t(`common.${trip?.from.toLowerCase() ?? "kandahar"}`)} →{" "}
              {t(`common.${trip?.to.toLowerCase() ?? "kabul"}`)} · {booking.code}
            </Text>

            <Controller
              control={control}
              name="rating"
              render={({ field }) => (
                <>
                  <View className="flex-row items-center gap-2 mt-5">
                    {STARS.map((value) => (
                      <Ripple
                        key={value}
                        onPress={() => field.onChange(value)}
                        accessibilityLabel={t("rate.stars", { count: value })}
                        accessibilityState={{ selected: field.value >= value }}
                        className="p-1"
                      >
                        <Icon
                          name={field.value >= value ? "star" : "star-border"}
                          size={34}
                          color={field.value >= value ? colors.warning : colors.muted}
                        />
                      </Ripple>
                    ))}
                  </View>
                  <Text
                    className={cn(
                      "text-sm mt-2",
                      field.value > 0 ? "text-text font-semibold" : "text-muted",
                    )}
                  >
                    {field.value > 0 ? t(`rate.label${field.value}`) : t("rate.tapToRate")}
                  </Text>
                </>
              )}
            />
          </Card>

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
            loading={rateBooking.isPending || isSubmitting}
            onPress={handleSubmit(onSubmit, showValidationToast)}
          />
        </KeyboardAwareScrollView>
      )}
    </Screen>
  );
}
