import Constants from "expo-constants";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { Ripple } from "@/components/ui/Ripple";
import { showToast } from "@/components/ui/Toast";
import { useAuth } from "@/hooks/useAuth";
import { useDeleteAccountMutation } from "@/lib/queries/statsQueries";

export function DriverProfileFooter() {
  const { t } = useTranslation();
  const router = useRouter();
  const { signOut } = useAuth();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const deleteAccount = useDeleteAccountMutation();

  async function confirmDelete() {
    try {
      await deleteAccount.mutateAsync();
      showToast("success", t("driver.sections.deleted"));
      await signOut();
      router.replace("/");
    } catch {
      showToast("error", t("driver.saveFailed"), t("driver.saveFailedSub"));
    }
  }

  return (
    <>
      <AppButton
        label={t("driver.signOut")}
        variant="danger"
        icon="logout"
        iconPosition="left"
        className="mt-4"
        onPress={async () => {
          await signOut();
          router.replace("/");
        }}
      />

      <Ripple
        onPress={() => setDeleteOpen(true)}
        accessibilityLabel={t("driver.sections.delete")}
        className="items-center rounded-full py-2 mt-3"
      >
        <Text className="text-sm font-semibold text-error">{t("driver.sections.delete")}</Text>
      </Ripple>

      <View className="flex-row items-center justify-center gap-1.5 mt-1">
        <Text className="text-2xs text-muted">
          {t("driver.version", {
            version: Constants.expoConfig?.version ?? "—",
            build:
              Constants.expoConfig?.ios?.buildNumber ??
              Constants.expoConfig?.android?.versionCode ??
              "—",
          })}
        </Text>
      </View>

      <ConfirmationModal
        visible={deleteOpen}
        danger
        loading={deleteAccount.isPending}
        title={t("driver.sections.deleteTitle")}
        description={t("driver.sections.deleteBody")}
        confirmLabel={t("driver.sections.deleteConfirm")}
        cancelLabel={t("driver.sections.deleteCancel")}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </>
  );
}
