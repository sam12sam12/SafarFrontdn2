import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { cn } from "@/utils/cn";
import { colors } from "@/utils/theme";
import { AppButton } from "./AppButton";
import { BottomSheet } from "./BottomSheet";
import { Icon, type IconName } from "./Icon";
import { Ripple } from "./Ripple";

export type SelectOption<T extends string> = {
  value: T;
  label: string;
  icon?: IconName;
};

type Props<T extends string> = {
  visible: boolean;
  onClose: () => void;
  title: string;
  options: SelectOption<T>[];
  value: T;
  onSelect: (value: T) => void;
  /** When passed, a "Clear filter" row appears while a non-default value is
   * chosen. Resets to this value. */
  clearTo?: T;
};

/** A single-select bottom-sheet menu — the app's one list-picker pattern.
 * Flat rows with a divider between them, a leading icon that tints primary
 * once selected, and a trailing radio dot — no bordered/tinted box per row. */
export function SelectMenuSheet<T extends string>({
  visible,
  onClose,
  title,
  options,
  value,
  onSelect,
  clearTo,
}: Props<T>) {
  const { t } = useTranslation();
  const canClear = clearTo !== undefined && value !== clearTo;

  return (
    <BottomSheet visible={visible} onClose={onClose} title={title}>
      <View>
        {options.map((option, index) => {
          const active = option.value === value;
          return (
            <View key={option.value} className={cn(index > 0 && "border-t border-secBorder")}>
              <Ripple
                onPress={() => {
                  onSelect(option.value);
                  onClose();
                }}
                accessibilityLabel={option.label}
                accessibilityState={{ selected: active }}
                className="flex-row items-center gap-3 px-1 py-3.5"
              >
                {option.icon ? (
                  <Icon name={option.icon} size={20} color={active ? colors.primary : colors.secText} />
                ) : null}
                <Text
                  className={cn(
                    "flex-1 text-base-lg",
                    active ? "text-primary font-bold" : "text-text font-semibold",
                  )}
                >
                  {option.label}
                </Text>
                <Icon
                  name={active ? "radio-button-checked" : "radio-button-unchecked"}
                  size={20}
                  color={active ? colors.primary : colors.secText}
                />
              </Ripple>
            </View>
          );
        })}

        {canClear ? (
          <AppButton
            label={t("common.clearFilter")}
            onPress={() => {
              onSelect(clearTo);
              onClose();
            }}
            variant="text"
            icon="restart-alt"
            iconPosition="left"
            iconColor={colors.error}
            textClassName="text-error"
            className="mt-1"
          />
        ) : null}
      </View>
    </BottomSheet>
  );
}
