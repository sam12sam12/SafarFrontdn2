import { MotiView } from "moti";
import { useTranslation } from "react-i18next";
import { Modal, Pressable, Text, View } from "react-native";

import { cn } from "@/utils/cn";
import { colors } from "@/utils/theme";
import { AppButton } from "./AppButton";
import { Icon } from "./Icon";

type Props = {
  visible: boolean;
  title: string;
  description: string;
  /** destructive framing — red icon + danger confirm button. Defaults to
   * the neutral primary framing (e.g. "confirm booking"). */
  danger?: boolean;
  confirmLabel?: string;
  cancelLabel?: string;
  /** shows a spinner on the confirm button and disables both buttons so the
   * modal can't be dismissed or double-confirmed mid-action. */
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

/** centered "are you sure?" interrupt — title + description are always
 * passed by the caller, never hardcoded here. Tapping the backdrop counts
 * as cancel, same as the Cancel button. */
export function ConfirmationModal({
  visible,
  title,
  description,
  danger = false,
  confirmLabel,
  cancelLabel,
  loading = false,
  onConfirm,
  onCancel,
}: Props) {
  const { t } = useTranslation();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={loading ? undefined : onCancel}
    >
      <Pressable
        onPress={loading ? undefined : onCancel}
        className="flex-1 bg-black/50 items-center justify-center px-6"
      >
        <Pressable onPress={(e) => e.stopPropagation()} className="w-full">
          <MotiView
            from={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "timing", duration: 200 } as never}
            className="w-full rounded-base bg-card p-5 items-center shadow-sm shadow-shadowColor overflow-hidden"
          >
            <View
              className={cn(
                "w-14 h-14 rounded-full items-center justify-center mb-3",
                danger ? "bg-error/15" : "bg-primarySolid/15",
              )}
            >
              <Icon
                name={danger ? "warning" : "help"}
                color={danger ? colors.error : colors.primary}
                size={28}
              />
            </View>

            <Text className="text-lg font-bold text-text text-center">{title}</Text>
            <Text className="text-sm text-secText text-center mt-1.5 leading-5">
              {description}
            </Text>

            <View className="flex-row gap-x-3 mt-5 w-full">
              <AppButton
                label={cancelLabel ?? t("common.cancel")}
                variant="secondary"
                onPress={loading ? undefined : onCancel}
                disabled={loading}
                className="flex-1"
              />
              <AppButton
                label={confirmLabel ?? t("common.confirm")}
                variant={danger ? "danger" : "primary"}
                onPress={onConfirm}
                loading={loading}
                className="flex-1"
              />
            </View>
          </MotiView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
