import Constants from "expo-constants";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import { showToast } from "@/components/ui/Toast";
import { useAuth } from "@/hooks/useAuth";
import { useDeleteAccountMutation } from "@/lib/queries/statsQueries";
import { colors } from "@/utils/theme";

/** Same closing block as the passenger profile: log out, delete, version. */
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
        label={t("profile.logout")}
        variant="danger"
        icon="logout"
        iconPosition="left"
        className="mt-5"
        onPress={async () => {
          await signOut();
          router.replace("/");
        }}
      />

      <View className="items-center mt-4 gap-1">
        <Ripple
          onPress={() => setDeleteOpen(true)}
          accessibilityLabel={t("profile.delete")}
          className="rounded-full px-3 py-1.5"
        >
          <Text className="text-sm font-semibold text-error">{t("profile.delete")}</Text>
        </Ripple>
        <View className="flex-row items-center gap-1.5">
          <Icon name="route" size={11} color={colors.muted} />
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
