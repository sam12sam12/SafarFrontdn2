import { LinearGradient } from "expo-linear-gradient";
import { ActivityIndicator, Text, View } from "react-native";
import { useCSSVariable } from "uniwind";

import { cn } from "@/utils/cn";
import { Icon, type IconName } from "./Icon";
import { Ripple } from "./Ripple";
import { colors } from "@/utils/theme";

type Variant =
  | "primary"
  | "secondary"
  | "outline"
  | "danger"
  | "warning"
  | "ghost"
  | "dark"
  | "text"
  | "white"
  | "glass";

type Size = "xs" | "sm" | "md";

type Props = {
  label: string;
  onPress?: () => void;
  /** for a button inside a pressable card — the tap must not open the card */
  stopPropagation?: boolean;
  variant?: Variant;
  size?: Size;
  /** fully rounded chip/pill shape instead of the default rounded-base corners */
  pill?: boolean;
  icon?: IconName;
  iconPosition?: "left" | "right";
  /** overrides the variant's default icon color — e.g. keeping a rating star amber */
  iconColor?: string;
  /** stacks the icon above the label instead of beside it — for icon-tile action rows */
  direction?: "row" | "column";
  loading?: boolean;
  disabled?: boolean;
  className?: string;
  textClassName?: string;
};

const SHELL: Record<Variant, string> = {
  primary: "bg-primarySolid",
  secondary: "bg-card border border-border",
  outline: "bg-transparent border border-primaryBorder",
  danger: "bg-transparent border border-error/40",
  warning: "bg-transparent border border-warning/40",
  ghost: "bg-primarySoft",
  dark: "bg-text",
  text: "bg-transparent",
  /** solid surface for a CTA sitting on top of a primary-colored hero/gradient */
  white: "bg-card",
  /** translucent surface for a CTA sitting on top of a primary-colored hero/gradient */
  glass: "bg-card/15 border border-card/20",
};

const TEXT: Record<Variant, string> = {
  primary: "text-onPrimary",
  secondary: "text-text",
  outline: "text-primary",
  danger: "text-error",
  warning: "text-warning",
  ghost: "text-primary",
  dark: "text-onPrimary",
  text: "text-primary",
  white: "text-primary",
  glass: "text-onPrimary",
};

const SIZE: Record<Size, { shell: string; text: string; icon: number; gap: string }> = {
  xs: { shell: "px-3 py-1.5", text: "text-sm", icon: 13, gap: "gap-1" },
  sm: { shell: "px-4 py-2.5", text: "text-base-lg", icon: 16, gap: "gap-1.5" },
  md: { shell: "px-5 py-3.5", text: "text-md", icon: 18, gap: "gap-2" },
};

export function AppButton({
  label,
  onPress,
  stopPropagation,
  variant = "primary",
  size = "md",
  pill,
  icon,
  iconPosition = "right",
  iconColor: iconColorOverride,
  direction = "row",
  loading,
  disabled,
  className,
  textClassName,
}: Props) {
  const [primary, onPrimary, ctaFrom, ctaTo] = useCSSVariable([
    "--color-primary",
    "--color-onPrimary",
    "--color-ctaFrom",
    "--color-ctaTo",
  ]) as string[];

  const iconColor =
    iconColorOverride ??
    (variant === "primary" || variant === "dark"
      ? onPrimary
      : variant === "glass"
        ? colors.onPrimary
        : variant === "danger"
          ? colors.error
          : variant === "warning"
            ? colors.warning
            : primary);

  const { shell, text, icon: iconSize, gap } = SIZE[size];

  const content = (
    <View
      className={cn(
        direction === "column" ? "flex-col" : "flex-row",
        "items-center justify-center",
        gap,
        shell,
      )}
    >
      {loading ? (
        <ActivityIndicator size="small" color={iconColor} />
      ) : direction === "column" ? (
        <>
          {icon && <Icon name={icon} size={iconSize} color={iconColor} />}
          <Text className={cn("font-bold", text, TEXT[variant], textClassName)}>{label}</Text>
        </>
      ) : (
        <>
          {icon && iconPosition === "left" && <Icon name={icon} size={iconSize} color={iconColor} />}
          <Text className={cn("font-bold", text, TEXT[variant], textClassName)}>{label}</Text>
          {icon && iconPosition === "right" && <Icon name={icon} size={iconSize} color={iconColor} />}
        </>
      )}
    </View>
  );

  return (
    <Ripple
      onPress={onPress}
      stopPropagation={stopPropagation}
      disabled={disabled || loading}
      accessibilityLabel={label}
      className={cn(
        pill ? "rounded-full" : "rounded-base",
        SHELL[variant],
        variant === "primary" && "shadow-button shadow-buttonShadow",
        disabled && "opacity-50",
        className,
      )}
    >
      {/* Fills the whole pressable, including any padding the caller set via
       * className — a gradient laid out inline would stop at the content box
       * and leave a lighter inset rectangle that reads as a pressed state. */}
      {variant === "primary" ? (
        <LinearGradient
          colors={[ctaFrom, ctaTo]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          pointerEvents="none"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            borderRadius: pill ? 999 : 13,
          }}
        />
      ) : null}
      {content}
    </Ripple>
  );
}
