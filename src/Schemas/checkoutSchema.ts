import type { DefaultValues } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";

import type { BookingPassengerInput, CreateBookingInput } from "@/lib/queries/bookingsQueries";

export function useCheckoutSchema() {
  const { t } = useTranslation();

  return z.object({
    name: z.string().trim().min(1, t("payment.fullName")),
    phone: z.string().trim(),
    luggage: z.string(),
    note: z.string().trim().optional(),
    accepted: z.boolean().refine((value) => value, {
      message: t("payment.acceptPolicyError"),
    }),
  });
}

export type CheckoutFormValues = z.infer<ReturnType<typeof useCheckoutSchema>>;

export function getCheckoutDefaults(name?: string): DefaultValues<CheckoutFormValues> {
  return {
    name: name ?? "",
    // Always empty: no demo number is ever pre-filled, so an unset phone shows
    // the placeholder and the passenger types their own.
    phone: "",
    luggage: "0",
    note: "",
    accepted: false,
  };
}

export function toCreateBookingInput(
  tripId: string,
  seatIds: string[],
  values: CheckoutFormValues,
  luggageLabel: string,
  passengers: BookingPassengerInput[],
): CreateBookingInput {
  return {
    tripId,
    seats: seatIds,
    name: values.name.trim(),
    phone: values.phone.replace(/\s/g, ""),
    // No online gateway is live. A booking is a hold paid at boarding; the
    // desk is the only place that can mark it paid.
    payment: "cash",
    passengers,
    luggage: values.luggage === "0" ? undefined : luggageLabel,
    note: values.note?.trim() || undefined,
  };
}
