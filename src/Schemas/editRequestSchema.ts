import type { DefaultValues } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";

import type { Booking } from "@/lib/api/types";

import { phoneLooksValid } from "./checkoutSchema";

/** Name, phone and note — the three things a passenger still owns while the
 * desk is deciding. Seats are validated by the server (availability), so they
 * are not part of the form values. */
export function useEditRequestSchema() {
  const { t } = useTranslation();

  return z.object({
    name: z.string().trim().min(1, t("payment.fullName")),
    phone: z
      .string()
      .trim()
      .min(1, t("payment.phoneRequired"))
      .refine(phoneLooksValid, t("payment.phoneInvalid")),
    note: z.string().max(500),
  });
}

export type EditRequestFormValues = z.infer<ReturnType<typeof useEditRequestSchema>>;

export function getEditRequestDefaults(booking?: Booking): DefaultValues<EditRequestFormValues> {
  return {
    name: booking?.passengerName ?? "",
    phone: booking?.phone ?? "",
    note: booking?.note ?? "",
  };
}
