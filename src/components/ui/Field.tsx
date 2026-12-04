import { Text, TextInput, View, type KeyboardTypeOptions } from "react-native";

import { cn } from "@/utils/cn";
import { Icon, type IconName } from "./Icon";
import { colors } from "@/utils/theme";

type Props = {
  label?: string;
  hint?: string;
  /** Validation error message — swaps the border to error-red and renders
   * this text below instead of `hint`. */
  error?: string;
  placeholder?: string;
  value: string;
  onChangeText?: (value: string) => void;
  onBlur?: () => void;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  icon?: IconName;
  prefix?: string;
  multiline?: boolean;
  editable?: boolean;
  className?: string;
  right?: React.ReactNode;
};

export function Field({
  label,
  hint,
  error,
  placeholder,
  value,
  onChangeText,
  onBlur,
  keyboardType,
  autoCapitalize,
  icon,
  prefix,
  multiline,
  editable = true,
  className,
  right,
}: Props) {
  return (
    <View className={className}>
      {label ? (
        <Text className="text-base-lg font-semibold text-text mb-2">{label}</Text>
      ) : null}
      <View
        className={cn(
          "flex-row items-center gap-2 rounded-base bg-elevated border px-4",
          error ? "border-error" : "border-border",
          multiline ? "py-3 items-start" : "py-1",
        )}
      >
        {prefix ? (
          <Text className="text-base-lg font-semibold text-text border-r border-border pr-2">
            {prefix}
          </Text>
        ) : null}
        {icon ? <Icon name={icon} size={18} color={error ? colors.error : colors.muted} /> : null}
        <TextInput
          value={value}
          onChangeText={onChangeText}
          onBlur={onBlur}
          placeholder={placeholder}
          placeholderTextColor={colors.placeholder}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={autoCapitalize === "none" ? false : undefined}
          editable={editable}
          multiline={multiline}
          className={cn("flex-1 text-base-lg text-text", multiline && "min-h-[84px]")}
          style={multiline ? { textAlignVertical: "top" } : undefined}
        />
        {right}
      </View>
      {error ? (
        <Text className="text-sm text-error mt-1.5">{error}</Text>
      ) : hint ? (
        <Text className="text-sm text-muted mt-1.5">{hint}</Text>
      ) : null}
    </View>
  );
}
