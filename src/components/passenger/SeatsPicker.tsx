import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, TextInput, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import { cn } from "@/utils/cn";
import { colors } from "@/utils/theme";

const MIN_SEATS = 1;
const MAX_SEATS = 4;

type Props = {
  visible: boolean;
  onClose: () => void;
  value: number;
  onChange: (value: number) => void;
};

function clamp(value: number) {
  if (Number.isNaN(value)) return MIN_SEATS;
  return Math.min(MAX_SEATS, Math.max(MIN_SEATS, value));
}

/**
 * Seat-count picker. It edits a local draft, so the results underneath never
 * churn while the passenger is deciding — the draft is committed once, on
 * Done, and also when the sheet is dismissed with pending changes (backdrop,
 * swipe or back), so no change is silently lost.
 */
export function SeatsPicker({ visible, onClose, value, onChange }: Props) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState(value);

  // Re-seed the draft from the committed value each time the sheet opens.
  const [wasOpen, setWasOpen] = useState(false);
  if (visible && !wasOpen) {
    setWasOpen(true);
    setDraft(value);
  } else if (!visible && wasOpen) {
    setWasOpen(false);
  }

  /** Push the draft up, but only when it actually differs from the filter. */
  const commit = () => {
    if (draft !== value) onChange(draft);
  };

  /** Done, backdrop, swipe and back all end the same way: commit, then close. */
  const close = () => {
    commit();
    onClose();
  };

  const reset = () => {
    setDraft(MIN_SEATS);
    if (MIN_SEATS !== value) onChange(MIN_SEATS);
    onClose();
  };

  return (
    <BottomSheet visible={visible} onClose={close} title={t("home.seatsTitle")}>
      <View className="items-center gap-1 mb-4">
        <View className="flex-row items-center gap-4">
          <Ripple
            onPress={() => setDraft(clamp(draft - 1))}
            disabled={draft <= MIN_SEATS}
            accessibilityLabel={t("common.removePassenger")}
            className={cn(
              "w-11 h-11 rounded-full items-center justify-center border border-border bg-elevated",
              draft <= MIN_SEATS && "opacity-40",
            )}
          >
            <Icon name="remove" size={20} color={colors.text} />
          </Ripple>

          <TextInput
            value={String(draft)}
            onChangeText={(text) => setDraft(clamp(Number(text.replace(/[^0-9]/g, "")) || MIN_SEATS))}
            keyboardType="number-pad"
            maxLength={1}
            textAlign="center"
            className="text-3xl font-bold text-text w-16"
            accessibilityLabel={t("home.seatsTitle")}
          />

          <Ripple
            onPress={() => setDraft(clamp(draft + 1))}
            disabled={draft >= MAX_SEATS}
            accessibilityLabel={t("common.addPassenger")}
            className={cn(
              "w-11 h-11 rounded-full items-center justify-center bg-primarySolid",
              draft >= MAX_SEATS && "opacity-40",
            )}
          >
            <Icon name="add" size={20} color={colors.onPrimary} />
          </Ripple>
        </View>
        <Text className="text-sm text-secText mt-2">{t("home.seatsHint")}</Text>
      </View>

      <AppButton label={t("common.done")} onPress={close} />

      {draft > MIN_SEATS || value > MIN_SEATS ? (
        <AppButton
          label={t("common.clearFilter")}
          onPress={reset}
          variant="text"
          icon="restart-alt"
          iconPosition="left"
          iconColor={colors.error}
          textClassName="text-error"
          className="mt-1"
        />
      ) : null}
    </BottomSheet>
  );
}
