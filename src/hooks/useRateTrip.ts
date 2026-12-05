import { zodResolver } from "@hookform/resolvers/zod";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import {
  getRateTripDefaults,
  type RateTripFormValues,
  toRateBookingInput,
  useRateTripSchema,
} from "@/Schemas/rateTripSchema";
import { showToast } from "@/components/ui/Toast";
import { useBookingQuery, useRateBookingMutation } from "@/lib/queries/bookingsQueries";
import { useDriverQuery } from "@/lib/queries/driversQueries";
import { useTripQuery } from "@/lib/queries/tripsQueries";

export const STARS = [1, 2, 3, 4, 5];

export function useRateTrip() {
  const router = useRouter();
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const bookingQuery = useBookingQuery(id);
  const { data: booking } = bookingQuery;
  const { data: trip } = useTripQuery(booking?.tripId);
  const { data: driver } = useDriverQuery(trip?.driverId);
  const rateBooking = useRateBookingMutation();
  const schema = useRateTripSchema();

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting, isDirty },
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

  return {
    t,
    booking,
    trip,
    driver,
    control,
    bookingQuery,
    loading: bookingQuery.isLoading || !booking,
    isPending: rateBooking.isPending,
    isSubmitting,
    hasChanges: isDirty && !rateBooking.isPending,
    submit: handleSubmit(onSubmit, showValidationToast),
  };
}

export type RateTripScreen = ReturnType<typeof useRateTrip>;
