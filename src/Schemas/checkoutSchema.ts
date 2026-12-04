import type { DefaultValues } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";

import type { PaymentMethod } from "@/lib/api/types";
import type { CreateBookingInput } from "@/lib/queries/bookingsQueries";

export function useCheckoutSchema() {
  const { t } = useTranslation();

  return z
    .object({
      name: z.string().trim().min(1, t("payment.fullName")),
      phone: z.string().trim(),
      luggage: z.string(),
      note: z.string().trim().optional(),
      payment: z.enum(["hesabpay", "cash"]).nullable(),
    })
    .superRefine((data, ctx) => {
      if (data.payment === null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t("payment.selectMethod"),
          path: ["payment"],
        });
      }
    });
}

export type CheckoutFormValues = z.infer<ReturnType<typeof useCheckoutSchema>>;

export function getCheckoutDefaults(
  name?: string,
  defaultPayment?: PaymentMethod | null,
): DefaultValues<CheckoutFormValues> {
  return {
    name: name ?? "",
    // Always empty: no demo number is ever pre-filled, so an unset phone shows
    // the placeholder and the passenger types their own.
    phone: "",
    luggage: "0",
    note: "",
    payment: defaultPayment ?? null,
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
    payment: values.payment as PaymentMethod,
    luggage: values.luggage === "0" ? undefined : luggageLabel,
    note: values.note?.trim() || undefined,
  };
}
