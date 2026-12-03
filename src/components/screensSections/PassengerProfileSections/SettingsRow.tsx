import type { ReactNode } from "react";
import { Text, View } from "react-native";

import { Icon, type IconName } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import { Section } from "@/components/ui/Section";
import { cn } from "@/utils/cn";

export type Tone = "blue" | "red" | "amber" | "slate";

const TONE: Record<Tone, { bg: string; color: string }> = {
  blue: { bg: "bg-primarySoft", color: "#1D4ED8" },
  red: { bg: "bg-errorSoft", color: "#EF4444" },
  amber: { bg: "bg-warningSoft", color: "#F59E0B" },
  slate: { bg: "bg-disable", color: "#64748B" },
};

export function SectionLabel({ label }: { label: string }) {
  return <Section title={label} className="mt-5 mb-2 px-1" />;
}

export function Divider() {
  return <View className="h-[1px] bg-secBorder ms-12" />;
}

export function SettingsRow({
  icon,
  tone,
  title,
  subtitle,
  value,
  valueTone,
  right,
  onPress,
}: {
  icon: IconName;
  tone: Tone;
  title: string;
  subtitle: string;
  value?: string;
  valueTone?: "default" | "success";
  right?: ReactNode;
  onPress?: () => void;
}) {
  return (
    <Ripple
      onPress={onPress}
      accessibilityLabel={title}
      className="flex-row items-center gap-3 py-2.5"
    >
      <View className={cn("w-9 h-9 rounded-full items-center justify-center", TONE[tone].bg)}>
        <Icon name={icon} size={18} color={TONE[tone].color} />
      </View>
      <View className="flex-1">
        <Text className="text-base-lg font-semibold text-text">{title}</Text>
        <Text className="text-xs text-secText mt-0.5" numberOfLines={1}>
          {subtitle}
        </Text>
      </View>
      {right ?? (
        <View className="flex-row items-center gap-1">
          {value ? (
            <Text
              className={cn(
                "text-base font-semibold",
                valueTone === "success" ? "text-success" : "text-secText",
              )}
            >
              {value}
            </Text>
          ) : null}
          <Icon name="chevron-right" size={18} color="#94A3B8" />
        </View>
      )}
    </Ripple>
  );
}
