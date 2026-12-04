import { MaterialIcons } from "@expo/vector-icons";
import type { ComponentProps } from "react";
import { useMemo } from "react";
import { I18nManager, Platform } from "react-native";
import { useCSSVariable } from "uniwind";

import { useLanguageStore } from "@/Stores/useLanguageStore";
import { colors } from "@/utils/theme";

export type IconName = ComponentProps<typeof MaterialIcons>["name"];

type Props = {
  name: IconName;
  size?: number;
  color?: string;
};

/**
 * Directional glyphs that must point the other way in RTL. The icon art is
 * drawn for LTR, so under RTL we mirror these horizontally — every call site
 * just names the LTR icon and never has to think about direction.
 *
 * Web never sets `I18nManager.isRTL` (the layout direction comes from the
 * language store), so it has to be read here too or web RTL keeps LTR arrows.
 */
const MIRRORED_ICONS = new Set<IconName>([
  "arrow-back",
  "arrow-forward",
  "arrow-back-ios",
  "arrow-forward-ios",
  "arrow-back-ios-new",
  "chevron-left",
  "chevron-right",
  "keyboard-arrow-left",
  "keyboard-arrow-right",
  "navigate-before",
  "navigate-next",
  "arrow-right-alt",
  "subdirectory-arrow-left",
  "subdirectory-arrow-right",
  "reply",
  "send",
]);

/**
 * Icons take a `color` string, so they cannot use a `className` and most call
 * sites pass a raw value from the static light palette (`colors.text`,
 * `colors.primary`, …). Those hexes are unreadable on a dark surface — a back
 * arrow in `colors.text` is 1.07:1 against a dark card. This bridge maps the
 * palette values onto the live theme tokens so every icon follows the theme
 * without touching 200 call sites. Unmapped colors (white on a gradient,
 * brand-specific tints) pass through untouched.
 */
const COLOR_TO_TOKEN: Record<string, string> = {
  "#0B1220": "--color-text",
  "#64748B": "--color-secText",
  "#94A3B8": "--color-muted",
  "#A8B3C4": "--color-placeholder",
  "#1D4ED8": "--color-primary",
  "#1E3A8A": "--color-primaryDark",
  "#3B82F6": "--color-primaryLight",
  "#EAF1FF": "--color-primarySoft",
  "#CBDCFB": "--color-primaryBorder",
  "#0F766E": "--color-teal",
  "#6366F1": "--color-violet",
  "#10B981": "--color-success",
  "#F59E0B": "--color-warning",
  "#EF4444": "--color-error",
};

const THEMED_TOKENS = [...new Set(Object.values(COLOR_TO_TOKEN))];

export function Icon({ name, size = 20, color = colors.secText }: Props) {
  const language = useLanguageStore((state) => state.language);
  const themeValues = useCSSVariable(THEMED_TOKENS) as string[];
  const tokenColor = useMemo(() => {
    const byToken: Record<string, string> = {};
    THEMED_TOKENS.forEach((token, index) => {
      byToken[token] = themeValues[index];
    });
    return byToken[COLOR_TO_TOKEN[color.toUpperCase()] ?? ""] as string | undefined;
  }, [themeValues, color]);
  const rtl =
    Platform.OS === "web" ? language === "ps" || language === "fa" : I18nManager.isRTL;
  const mirror = rtl && MIRRORED_ICONS.has(name);
  return (
    <MaterialIcons
      name={name}
      size={size}
      color={tokenColor ?? color}
      style={mirror ? { transform: [{ scaleX: -1 }] } : undefined}
    />
  );
}
