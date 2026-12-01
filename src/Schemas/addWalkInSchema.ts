import type { DefaultValues } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";

import type { AddWalkInInput } from "@/lib/queries/bookingsQueries";

export function useAddWalkInSchema() {
  const { t } = useTranslation();

  return z.object({
    seatId: z.string().nullable(),
    name: z.string().trim().min(2, t("owner.nameRequiredBody")),
    phone: z.string().trim(),
    pickup: z.string(),
    luggage: z.string(),
    note: z.string(),
    paid: z.boolean(),
  });
}

export type AddWalkInFormValues = z.infer<ReturnType<typeof useAddWalkInSchema>>;

export function getAddWalkInDefaults(
  seatId: string | null,
  pickup: string,
): DefaultValues<AddWalkInFormValues> {
  return {
    seatId,
    name: "",
    phone: "",
    pickup,
    luggage: "",
    note: "",
    paid: true,
  };
}

export function toAddWalkInInput(
  tripId: string,
  values: AddWalkInFormValues,
  luggageLabel: string | undefined,
): AddWalkInInput {
  return {
    tripId,
    seatId: values.seatId as string,
    name: values.name.trim(),
    phone: values.phone.trim(),
    pickup: values.pickup,
    luggage: luggageLabel,
    note: values.note,
    paid: values.paid,
  };
}
