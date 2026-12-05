import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { Card } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import { showToast } from "@/components/ui/Toast";
import type { AdminInvite } from "@/lib/api/adminsApi";
import { apiErrorMessage } from "@/lib/api/client";
import { useInviteAdminMutation } from "@/lib/queries/adminsQueries";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Adds a colleague by email. HTTP 201 promotes an existing account at once;
 * an unknown address waits here until that person signs in with Google. */
export function AdminInviteSection({ invites }: { invites: AdminInvite[] }) {
  const { t, i18n } = useTranslation();
  const [email, setEmail] = useState("");
  const mutation = useInviteAdminMutation();
  const trimmed = email.trim();
  const valid = EMAIL.test(trimmed);

  const submit = () => {
    if (!valid || mutation.isPending) return;
    mutation.mutate(trimmed, {
      onSuccess: () => {
        showToast(
          "success",
          t("owner.adminsAddedTitle"),
          t("owner.adminsAddedBody", { email: trimmed }),
        );
        setEmail("");
      },
      onError: (error) =>
        showToast("error", t("owner.adminsErrorTitle"), apiErrorMessage(error)),
    });
  };

  return (
    <>
      <Card>
        <Text className="text-lg font-bold text-text">{t("owner.adminsInviteTitle")}</Text>
        <Text className="text-sm text-secText mt-1 leading-5">{t("owner.adminsInviteBody")}</Text>
        <Field
          className="mt-3"
          label={t("owner.adminsEmailLabel")}
          placeholder={t("owner.adminsEmailPlaceholder")}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          icon="mail-outline"
        />
        <AppButton
          className="mt-3"
          label={t("owner.adminsAddButton")}
          onPress={submit}
          loading={mutation.isPending}
          disabled={!valid}
        />
      </Card>

      {invites.length > 0 ? (
        <Card>
          <Text className="text-base font-bold text-text">{t("owner.adminsPending")}</Text>
          <Text className="text-sm text-secText mt-1 leading-5">{t("owner.adminsPendingBody")}</Text>
          {invites.map((invite) => (
            <View
              key={invite.id}
              className="flex-row items-center justify-between gap-3 mt-3"
            >
              <Text className="flex-1 text-base-lg font-semibold text-text" numberOfLines={1}>
                {invite.email}
              </Text>
              <Text className="text-sm text-secText">
                {new Date(invite.invitedAt).toLocaleDateString(i18n.language)}
              </Text>
            </View>
          ))}
        </Card>
      ) : null}
    </>
  );
}
