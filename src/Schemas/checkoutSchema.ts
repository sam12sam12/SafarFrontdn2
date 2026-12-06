import type { DefaultValues } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";

import type { CreateBookingInput } from "@/lib/queries/bookingsQueries";

/** Afghan local (07…) and international (+93… / +<country>) shapes, checked on
 * the digits alone so spaces, dashes and parentheses do not fail a real number. */
export const phoneLooksValid = (raw: string) =>
  /^(?:\+93|0093|93|0)\d{9}$|^\+\d{7,15}$/.test(raw.replace(/[\s()-]/g, ""));

export function useCheckoutSchema() {
  const { t } = useTranslation();

  return z.object({
    name: z.string().trim().min(1, t("payment.fullName")),
    phone: z
      .string()
      .trim()
      .min(1, t("payment.phoneRequired"))
      .refine(phoneLooksValid, t("payment.phoneInvalid")),
    luggage: z.string(),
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
    // Pre-accepted: the terms are part of the fare, so the passenger never has
    // to tick the box by hand before the request can be sent.
    accepted: true,
  };
}

export function toCreateBookingInput(
  tripId: string,
  seatIds: string[],
  values: CheckoutFormValues,
  luggageLabel: string,
): CreateBookingInput {
  return {
    tripId,
    seats: seatIds,
    name: values.name.trim(),
    phone: values.phone.replace(/\s/g, ""),
    // No online gateway is live. A booking is a hold paid at boarding; the
    // desk is the only place that can mark it paid.
    payment: "cash",
    luggage: values.luggage === "0" ? undefined : luggageLabel,
  };
}
