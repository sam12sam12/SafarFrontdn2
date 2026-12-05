import { useRouter } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Modal, Pressable, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import { showToast } from "@/components/ui/Toast";
import { apiErrorMessage } from "@/lib/api/client";
import type { Driver } from "@/lib/api/types";
import { useDeleteDriverMutation } from "@/lib/queries/driversQueries";
import { cn } from "@/utils/cn";
import { colors } from "@/utils/theme";

type Props = {
  driver: Driver;
  /** Where to go after a successful delete (the profile pops back). */
  onDeleted?: () => void;
  className?: string;
};

/** The roster's action menu: edit and delete behind the vertical dots. The
 * delete path is a second, explicit confirmation — a driver's account is not
 * something a stray tap should remove. */
export function DriverRowMenu({ driver, onDeleted, className }: Props) {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const remove = useDeleteDriverMutation();

  const edit = () => {
    setOpen(false);
    router.push({ pathname: "/owner/driver/edit/[id]", params: { id: driver.id } });
  };

  const confirmDelete = () => {
    remove.mutate(driver.id, {
      onSuccess: () => {
        setConfirming(false);
        showToast(
          "success",
          t("owner.driverDeleted"),
          t("owner.driverDeletedSub", { name: driver.name }),
        );
        onDeleted?.();
      },
      onError: (error) => {
        setConfirming(false);
        showToast("error", t("owner.couldNotDeleteDriver"), apiErrorMessage(error));
      },
    });
  };

  return (
    <>
      <Ripple
        onPress={() => setOpen(true)}
        accessibilityLabel={t("owner.driverActions")}
        className={cn("w-9 h-9 rounded-full items-center justify-center", className)}
      >
        <Icon name="more-vert" size={20} color={colors.secText} />
      </Ripple>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable
          accessibilityLabel={t("common.close")}
          onPress={() => setOpen(false)}
          className="flex-1 bg-overlay justify-end"
        >
          <Pressable
            onPress={(event) => event.stopPropagation()}
            className="mx-3 rounded-lg border border-border bg-card p-1.5 shadow-raised shadow-shadowStrong"
            style={{ marginBottom: insets.bottom + 16 }}
          >
            <Ripple
              onPress={edit}
              accessibilityLabel={t("owner.edit")}
              className="flex-row items-center gap-2.5 rounded-base px-3 py-3"
            >
              <Icon name="edit" size={18} color={colors.text} />
              <Text className="flex-1 text-base-lg font-semibold text-text">
                {t("owner.edit")}
              </Text>
            </Ripple>
            <Ripple
              onPress={() => {
                setOpen(false);
                setConfirming(true);
              }}
              accessibilityLabel={t("owner.deleteDriver")}
              className="flex-row items-center gap-2.5 rounded-base px-3 py-3"
            >
              <Icon name="delete-outline" size={18} color={colors.error} />
              <Text className="flex-1 text-base-lg font-semibold text-error">
                {t("owner.deleteDriver")}
              </Text>
            </Ripple>
          </Pressable>
        </Pressable>
      </Modal>

      <ConfirmationModal
        visible={confirming}
        danger
        loading={remove.isPending}
        title={t("owner.deleteDriverTitle")}
        description={t("owner.deleteDriverBody", { name: driver.name })}
        confirmLabel={t("owner.deleteDriver")}
        cancelLabel={t("common.cancel")}
        onConfirm={confirmDelete}
        onCancel={() => setConfirming(false)}
      />
    </>
  );
}
