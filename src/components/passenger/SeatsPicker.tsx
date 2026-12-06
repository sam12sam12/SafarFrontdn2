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
  /** `null` means "any": no seat constraint at all. */
  value: number | null;
  onChange: (value: number | null) => void;
};

function clamp(value: number) {
  if (Number.isNaN(value)) return MIN_SEATS;
  return Math.min(MAX_SEATS, Math.max(MIN_SEATS, value));
}

/**
 * Minimum-free-seats picker. Empty means "any seats" (every departure shows);
 * a number is a floor — 2 still lists a car with 3 or 4 seats free. It edits a
 * local draft, so the results underneath never churn while the passenger is
 * deciding — the draft is committed once, on Done, and also when the sheet is
 * dismissed with pending changes (backdrop, swipe or back).
 */
export function SeatsPicker({ visible, onClose, value, onChange }: Props) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState<number | null>(value);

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

  /** "Any seats" clears the constraint: every departure is listed again. */
  const clear = () => {
    setDraft(null);
    if (value !== null) onChange(null);
    onClose();
  };

  return (
    <BottomSheet visible={visible} onClose={close} title={t("home.seatsTitle")}>
      <View className="items-center gap-1 mb-4">
        <View className="flex-row items-center gap-4">
          <Ripple
            onPress={() => {
              if (draft !== null) setDraft(clamp(draft - 1));
            }}
            disabled={draft === null || draft <= MIN_SEATS}
            accessibilityLabel={t("common.removePassenger")}
            className={cn(
              "w-11 h-11 rounded-full items-center justify-center border border-border bg-elevated",
              (draft === null || draft <= MIN_SEATS) && "opacity-40",
            )}
          >
            <Icon name="remove" size={20} color={colors.text} />
          </Ripple>

          <TextInput
            value={draft === null ? "" : String(draft)}
            onChangeText={(text) => {
              const digits = text.replace(/[^0-9]/g, "");
              setDraft(digits.length === 0 ? null : clamp(Number(digits)));
            }}
            placeholder="—"
            placeholderTextColor={colors.muted}
            keyboardType="number-pad"
            maxLength={1}
            textAlign="center"
            className="text-3xl font-bold text-text w-16"
            accessibilityLabel={t("home.seatsTitle")}
          />

          <Ripple
            onPress={() => setDraft(draft === null ? MIN_SEATS : clamp(draft + 1))}
            disabled={draft !== null && draft >= MAX_SEATS}
            accessibilityLabel={t("common.addPassenger")}
            className={cn(
              "w-11 h-11 rounded-full items-center justify-center bg-primarySolid",
              draft !== null && draft >= MAX_SEATS && "opacity-40",
            )}
          >
            <Icon name="add" size={20} color={colors.onPrimary} />
          </Ripple>
        </View>
        <Text className="text-sm text-secText mt-2 text-center">
          {draft === null ? t("home.anySeats") : t("home.seatsMinimum")}
        </Text>
        <Text className="text-xs text-muted mt-1 text-center">{t("home.seatsHint")}</Text>
      </View>

      <View className="flex-row items-center gap-4 mt-4">
        <AppButton label={t("common.done")} onPress={close} className="flex-1" />
        <AppButton
          label={t("home.anySeats")}
          onPress={clear}
          variant="secondary"
          disabled={value === null && draft === null}
          className="flex-1"
        />
      </View>
    </BottomSheet>
  );
}
