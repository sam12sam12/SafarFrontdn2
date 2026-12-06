import { View } from "react-native";

import { cn } from "@/utils/cn";

import { Ripple } from "./Ripple";

type Props = {
  value: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
  accessibilityLabel?: string;
};

export function Toggle({ value, onChange, disabled, accessibilityLabel }: Props) {
  return (
    <Ripple
      onPress={() => onChange(!value)}
      disabled={disabled}
      accessibilityRole="switch"
      accessibilityState={{ checked: value, disabled }}
      accessibilityLabel={accessibilityLabel}
      className="py-1"
    >
      <View
        className={cn(
          "w-12 h-7 rounded-full px-0.5 justify-center",
          value ? "bg-primarySolid" : "bg-disable",
          disabled && "opacity-50",
        )}
      >
        <View
          className={cn(
            "w-6 h-6 rounded-full bg-card shadow-sm shadow-shadowColor",
            value ? "self-end" : "self-start",
          )}
        />
      </View>
    </Ripple>
  );
}
