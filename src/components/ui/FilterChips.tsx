import { ScrollView, Text } from "react-native";

import { cn } from "@/utils/cn";
import { Ripple } from "./Ripple";

type Props = {
  options: { label: string; value: string }[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
};

/** A direct pick-one-of-N row of pills — active fills solid primary, unlike
 * FilterTriggerChip's soft tint (that one opens a sheet; this one toggles
 * immediately), mirroring the same distinction as Bazar56's own FilterTab. */
export function FilterChips({ options, value, onChange, className }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerClassName={cn("gap-2 pr-4", className)}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Ripple
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="tab"
            accessibilityLabel={option.label}
            className={cn(
              "rounded-full px-4 py-1.5 border",
              active ? "bg-primarySolid border-primarySolid" : "bg-mainBack border-secBorder",
            )}
          >
            <Text
              className={cn(
                "text-base-lg font-bold whitespace-nowrap",
                active ? "text-onPrimary" : "text-secText",
              )}
            >
              {option.label}
            </Text>
          </Ripple>
        );
      })}
    </ScrollView>
  );
}
