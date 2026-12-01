import type { DefaultValues } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";

import type { AddDriverInput } from "@/lib/queries/driversQueries";

export function useAddDriverSchema() {
  const { t } = useTranslation();

  return z.object({
    photo: z.string().optional(),
    name: z.string().trim().min(3, t("owner.nameRequiredBody")),
    fatherName: z.string().trim().optional(),
    phone: z.string().trim().min(6, t("owner.phoneRequiredBody")),
    tazkira: z.string().trim().optional(),
    licenceNo: z.string().trim().optional(),
    licenceExpiry: z.string().trim().optional(),
    permitExpiry: z.string().trim().optional(),
    base: z.enum(["Kandahar", "Kabul"]),
    pay: z.string(),
    emergencyName: z.string().trim().optional(),
    emergencyPhone: z.string().trim().optional(),
    invite: z.boolean(),
  });
}

export type AddDriverFormValues = z.infer<ReturnType<typeof useAddDriverSchema>>;

export function getAddDriverDefaults(): DefaultValues<AddDriverFormValues> {
  return {
    photo: undefined,
    name: "",
    fatherName: "",
    phone: "",
    tazkira: "",
    licenceNo: "",
    licenceExpiry: "",
    permitExpiry: "",
    base: "Kandahar",
    pay: "1500",
    emergencyName: "",
    emergencyPhone: "",
    invite: true,
  };
}

export function toAddDriverInput(values: AddDriverFormValues): AddDriverInput {
  return {
    name: values.name.trim(),
    phone: values.phone.trim(),
    base: values.base,
    payPerTrip: Number(values.pay) || 1500,
    fatherName: values.fatherName?.trim() || undefined,
    tazkiraNo: values.tazkira?.trim() || undefined,
    licenceNo: values.licenceNo?.trim() || undefined,
    licenceExpiry: values.licenceExpiry?.trim() || undefined,
    permitExpiry: values.permitExpiry?.trim() || undefined,
    nameRelation: values.emergencyName?.trim() || undefined,
    photoUri: values.photo,
  };
}
