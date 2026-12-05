import type { DefaultValues } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";

import type { Driver } from "@/lib/api/types";
import type { UpdateDriverInput } from "@/lib/queries/driversQueries";

export function useEditDriverSchema() {
  const { t } = useTranslation();

  return z.object({
    name: z.string().trim().min(3, t("owner.nameRequiredBody")),
    phone: z.string().trim().min(6, t("owner.phoneRequiredBody")),
    email: z.string().trim().email(t("owner.emailInvalid")),
    base: z.enum(["Kandahar", "Kabul"]),
    canTakeTrips: z.boolean(),
  });
}

export type EditDriverFormValues = z.infer<ReturnType<typeof useEditDriverSchema>>;

/** Seeded mobiles already carry the +93 country code, but the field shows
 * the prefix itself — keep only the local digits. */
function localDigits(phone?: string) {
  return (phone ?? "").replace(/^\+?93\s*/, "").trim();
}

export function getEditDriverDefaults(
  driver?: Driver | null,
): DefaultValues<EditDriverFormValues> {
  return {
    name: driver?.name ?? "",
    phone: localDigits(driver?.phone),
    email: driver?.email ?? "",
    base: driver?.base ?? "Kandahar",
    canTakeTrips: driver?.canTakeTrips ?? true,
  };
}

export function toUpdateDriverInput(
  driverId: string,
  values: EditDriverFormValues,
): UpdateDriverInput {
  return {
    driverId,
    name: values.name.trim(),
    phone: `+93 ${values.phone.trim()}`.trim(),
    email: values.email.trim().toLowerCase(),
    base: values.base,
    canTakeTrips: values.canTakeTrips,
  };
}
