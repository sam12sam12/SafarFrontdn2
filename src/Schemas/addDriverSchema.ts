import type { DefaultValues } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";

import type { AddDriverInput } from "@/lib/queries/driversQueries";

/** The API normalises to `+93…` and rejects anything else, so the form checks
 * the same local and international shapes before it calls the server. */
const phoneLooksValid = (raw: string) =>
  /^(?:\+93|0093|93|0)\d{9}$|^\+\d{7,15}$/.test(raw.replace(/[\s()-]/g, ""));

export function useAddDriverSchema() {
  const { t } = useTranslation();

  return z.object({
    photo: z.string().optional(),
    name: z.string().trim().min(3, t("owner.nameRequiredBody")),
    phone: z
      .string()
      .trim()
      .min(6, t("owner.phoneRequiredBody"))
      .refine(phoneLooksValid, t("owner.phoneInvalid")),
    // the email is what carries the driver role — it must be a real address
    email: z.string().trim().email(t("owner.emailInvalid")),
    // The car is part of the roster row: a driver without a plate would be
    // assigned to a trip that shows "—" on every passenger ticket.
    vehicleModel: z.string().trim().min(2, t("owner.vehicleModelRequired")),
    plate: z.string().trim().min(3, t("owner.plateRequired")),
    base: z.enum(["Kandahar", "Kabul"]),
  });
}

export type AddDriverFormValues = z.infer<ReturnType<typeof useAddDriverSchema>>;

export function getAddDriverDefaults(): DefaultValues<AddDriverFormValues> {
  return {
    photo: undefined,
    name: "",
    phone: "",
    email: "",
    vehicleModel: "",
    plate: "",
    base: "Kandahar",
  };
}

export function toAddDriverInput(values: AddDriverFormValues): AddDriverInput {
  return {
    name: values.name.trim(),
    phone: values.phone.trim(),
    email: values.email.trim().toLowerCase(),
    vehicleModel: values.vehicleModel.trim(),
    plate: values.plate.trim().toUpperCase(),
    base: values.base,
    photoUri: values.photo,
  };
}
