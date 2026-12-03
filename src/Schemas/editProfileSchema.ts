import type { DefaultValues } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";

import type { PassengerProfile } from "@/lib/api/types";
import type { UpdateProfileInput } from "@/lib/queries/statsQueries";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function useEditProfileSchema() {
  const { t } = useTranslation();

  return z.object({
    name: z.string().trim().min(1, t("editProfile.nameRequired")),
    phone: z.string().trim(),
    email: z
      .string()
      .trim()
      .optional()
      .refine((value) => !value || EMAIL_RE.test(value), t("editProfile.emailInvalid")),
  });
}

export type EditProfileFormValues = z.infer<ReturnType<typeof useEditProfileSchema>>;

export function getEditProfileDefaults(
  profile?: PassengerProfile,
): DefaultValues<EditProfileFormValues> {
  return {
    name: profile?.name ?? "",
    phone: profile?.phone ?? "",
    email: profile?.email ?? "",
  };
}

export function toUpdateProfileInput(values: EditProfileFormValues): UpdateProfileInput {
  return {
    name: values.name.trim(),
    phone: values.phone.trim(),
    email: (values.email ?? "").trim(),
  };
}
