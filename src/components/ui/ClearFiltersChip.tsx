import { useTranslation } from "react-i18next";
import { Text } from "react-native";

import { colors } from "@/utils/theme";
import { Icon } from "./Icon";
import { Ripple } from "./Ripple";

type Props = {
  onPress: () => void;
  label?: string;
};

/**
 * The reset action, not another filter option — same pill shape as
 * FilterTriggerChip but error-tinted (border + 10%-tint fill + text/icon all
 * in the error color) so it reads as a clear "undo" affordance at a glance,
 * not just one more chip in the row. Leads a filter row and only ever
 * renders while at least one filter is active.
 */
export function ClearFiltersChip({ onPress, label }: Props) {
  const { t } = useTranslation();
  const text = label ?? t("common.clearAll");

  return (
    <Ripple
      onPress={onPress}
      accessibilityLabel={text}
      className="flex-row items-center gap-1 rounded-full border border-error bg-error/10 px-4 py-1.5"
    >
      <Icon name="close" size={16} color={colors.error} />
      <Text className="text-base-lg font-bold text-error whitespace-nowrap">{text}</Text>
    </Ripple>
  );
}
