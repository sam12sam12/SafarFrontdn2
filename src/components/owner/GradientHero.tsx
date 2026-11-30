import { LinearGradient } from "expo-linear-gradient";
import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { useCSSVariable } from "uniwind";

import { cn } from "@/utils/cn";
import { Icon, type IconName } from "../ui/Icon";

type Props = {
  /** small uppercase caption above the headline */
  eyebrow: string;
  /** large headline number/text (e.g. a revenue figure); omit for a tiles-only hero */
  amount?: string | number;
  /** small unit shown next to the amount, e.g. "AFN" */
  unit?: string;
  /** optional line under the headline */
  subline?: string;
  /** faint background glyph in the corner */
  icon?: IconName;
  className?: string;
  /** tile row and/or alert rows rendered below the headline */
  children?: ReactNode;
};

/**
 * The app's primary-gradient dashboard hero — the same idiom as `TripRouteHero`
 * and `NextTripCard`. One shared block for every owner overview so the Trips,
 * Stats, Bookings and Drivers tabs read as one system.
 */
export function GradientHero({ eyebrow, amount, unit, subline, icon, className, children }: Props) {
  const [primaryDark, primary, primaryLight] = useCSSVariable([
    "--color-primaryDark",
    "--color-primary",
    "--color-primaryLight",
  ]) as string[];

  return (
    <LinearGradient
      colors={[primaryDark, primary, primaryLight]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      className={cn("p-4 overflow-hidden", className)}
      style={{ borderRadius: 18 }}
    >
      {icon ? (
        <View className="absolute -right-6 -bottom-6 opacity-10">
          <Icon name={icon} size={150} color="#FFFFFF" />
        </View>
      ) : null}

      <Text className="text-2xs font-bold uppercase tracking-[1px] text-onPrimary/70">{eyebrow}</Text>

      {amount !== undefined ? (
        <View className="flex-row items-baseline gap-1.5 mt-1">
          <Text className="text-4xl font-bold text-onPrimary">{amount}</Text>
          {unit ? <Text className="text-base-lg font-semibold text-onPrimary/80">{unit}</Text> : null}
        </View>
      ) : null}

      {subline ? <Text className="text-sm text-onPrimary/70 mt-0.5">{subline}</Text> : null}

      {children}
    </LinearGradient>
  );
}

/** One translucent KPI tile inside a {@link GradientHero}. */
export function HeroTile({ label, value }: { label: string; value: string | number }) {
  return (
    <View className="flex-1 rounded-md bg-card/10 border border-card/15 px-2.5 py-2">
      <Text className="text-2xs font-semibold text-onPrimary/70" numberOfLines={1}>
        {label}
      </Text>
      <Text className="text-base-lg font-bold text-onPrimary mt-0.5" numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}
