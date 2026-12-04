import { Text } from "react-native";

import { cn } from "@/utils/cn";
import { colors } from "@/utils/theme";
import { Icon } from "./Icon";
import { Ripple } from "./Ripple";

type Props = {
  label: string;
  onPress: () => void;
  /** true once the user has picked a non-default value — swaps to the primary-tinted look */
  active?: boolean;
};

/**
 * Compact "text + chevron" filter trigger — a pill (rounded-full, px-4 py-1.5)
 * with no leading icon and a trailing keyboard-arrow-down, reading as a
 * dropdown rather than a toggle. Inactive is a plain card pill; active swaps
 * to a soft primary tint, never a solid fill.
 */
export function FilterTriggerChip({ label, onPress, active }: Props) {
  return (
    <Ripple
      onPress={onPress}
      accessibilityLabel={label}
      className={cn(
        "flex-row items-center gap-1 rounded-full border px-4 py-1.5",
        active ? "bg-primarySolid/10 border-primarySolid" : "bg-card border-border",
      )}
    >
      <Text
        numberOfLines={1}
        className={cn("text-base-lg whitespace-nowrap", active ? "text-primary" : "text-text")}
      >
        {label}
      </Text>
      <Icon
        name="keyboard-arrow-down"
        size={16}
        color={active ? colors.primary : colors.secText}
      />
    </Ripple>
  );
}
