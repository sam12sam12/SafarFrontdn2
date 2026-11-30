import { useTranslation } from "react-i18next";

import { colors } from "@/utils/theme";
import { AppButton } from "./AppButton";
import { BottomSheet } from "./BottomSheet";
import { CalendarMonth } from "./CalendarMonth";

type Props = {
  visible: boolean;
  onClose: () => void;
  /** Currently selected day, ISO `YYYY-MM-DD`. */
  value: string;
  onChange: (dateISO: string) => void;
  title?: string;
  /** When provided, shows an "Any day" reset row above the calendar. */
  onClear?: () => void;
  clearLabel?: string;
};

/**
 * Date picker sheet — the shared BottomSheet wrapping the custom tri-lingual
 * {@link CalendarMonth}. Current month only, no past days.
 */
export function DatePickerSheet({
  visible,
  onClose,
  value,
  onChange,
  title,
  onClear,
  clearLabel,
}: Props) {
  const { t } = useTranslation();

  return (
    <BottomSheet visible={visible} onClose={onClose} title={title ?? t("common.selectDate")}>
      {onClear ? (
        <AppButton
          label={clearLabel ?? t("common.reset")}
          onPress={() => {
            onClear();
            onClose();
          }}
          variant="secondary"
          size="sm"
          icon="event-busy"
          iconPosition="left"
          iconColor={colors.secText}
          className="mb-3"
        />
      ) : null}
      <CalendarMonth
        value={value}
        onSelect={(iso) => {
          onChange(iso);
          onClose();
        }}
      />
    </BottomSheet>
  );
}
