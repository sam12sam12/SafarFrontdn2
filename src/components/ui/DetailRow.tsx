import { Text, View } from "react-native";

import { cn } from "@/utils/cn";

type DetailRowProps = {
  label: string;
  value: string;
  tone?: "default" | "success" | "warning" | "muted";
  className?: string;
  valueClassName?: string;
};

export function DetailRow({ label, value, tone = "default", className, valueClassName }: DetailRowProps) {
  return (
    <View className={cn("flex-row items-center justify-between gap-4 py-2", className)}>
      <Text className="text-base text-secText flex-1" numberOfLines={2}>
        {label}
      </Text>
      <Text
        className={cn(
          "text-base-lg font-semibold text-right",
          tone === "success"
            ? "text-success"
            : tone === "warning"
              ? "text-warning"
              : tone === "muted"
                ? "text-muted"
                : "text-text",
          valueClassName,
        )}
      >
        {value}
      </Text>
    </View>
  );
}
