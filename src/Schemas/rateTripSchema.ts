import type { DefaultValues } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";

import type { Booking } from "@/lib/api/types";
import type { RateBookingInput } from "@/lib/queries/bookingsQueries";

export function useRateTripSchema() {
  const { t } = useTranslation();

  return z.object({
    rating: z.number().min(1, t("rate.pickStars")),
    review: z.string().trim().optional(),
  });
}

export type RateTripFormValues = z.infer<ReturnType<typeof useRateTripSchema>>;

export function getRateTripDefaults(
  booking?: Booking | null,
): DefaultValues<RateTripFormValues> {
  return {
    rating: booking?.rating ?? 0,
    review: booking?.review ?? "",
  };
}

export function toRateBookingInput(
  bookingId: string,
  values: RateTripFormValues,
): RateBookingInput {
  return {
    bookingId,
    rating: values.rating,
    review: values.review?.trim() || undefined,
  };
}
