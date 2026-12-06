import { Text, View } from "react-native";

import { cn } from "@/utils/cn";
import { colors } from "@/utils/theme";
import { Icon } from "./Icon";

type Props = {
  fromCity: string;
  toCity: string;
  departTime: string;
  departPeriod: string;
  arriveTime: string;
  arrivePeriod: string;
  duration: string;
  /** When set, shown under the connector line with a small date icon. */
  dateText?: string;
  /** "glass" is for the brand gradient: translucent surface, white type. */
  variant?: "default" | "glass";
  className?: string;
};

export function RouteStrip({
  fromCity,
  toCity,
  departTime,
  departPeriod,
  arriveTime,
  arrivePeriod,
  duration,
  dateText,
  variant = "default",
  className,
}: Props) {
  const glass = variant === "glass";
  const ink = glass ? colors.onPrimary : undefined;
  const strong = glass ? "text-onPrimary" : "text-text";
  const soft = glass ? "text-onPrimary/70" : "text-secText";

  return (
    <View
      className={cn(
        "flex-row items-center rounded-base border px-3 py-3",
        glass ? "bg-card/10 border-card/20" : "bg-elevated border-secBorder",
        className,
      )}
    >
      {/* `items-start` keeps the departure group on the strip's leading corner
          in both directions — the inner row is forced LTR for the time, so a
          stretched column would otherwise leave it floating toward the middle. */}
      <View className="flex-1 items-start">
        <View className="flex-row items-baseline gap-1" style={{ direction: "ltr" }}>
          <Text className={cn("text-xl font-bold", strong)}>{departTime}</Text>
          <Text className={cn("text-sm font-semibold", soft)}>{departPeriod}</Text>
        </View>
        {/* origin city + direction arrow — "Kandahar →" (flips in RTL) */}
        <View className="flex-row items-center gap-1 mt-0.5">
          <Text
            className={cn("text-sm font-bold shrink", glass ? "text-onPrimary" : "text-primary")}
            numberOfLines={1}
          >
            {fromCity}
          </Text>
          <Icon name="arrow-forward" size={12} color={ink ?? colors.primary} />
        </View>
      </View>

      <View className="flex-1 items-center px-1">
        <Text className={cn("text-xs mb-1", soft)}>{duration}</Text>
        <View className="flex-row items-center w-full">
          <View className={cn("w-1.5 h-1.5 rounded-full", glass ? "bg-onPrimary" : "bg-primarySolid")} />
          <View className={cn("flex-1 h-[2px]", glass ? "bg-onPrimary/50" : "bg-primarySolid/50")} />
          <View
            className={cn(
              "w-6 h-6 rounded-full border items-center justify-center -mx-0.5",
              glass ? "bg-card/20 border-card/20" : "bg-card border-primaryBorder",
            )}
          >
            <Icon name="directions-car" size={13} color={ink ?? colors.primary} />
          </View>
          <View className={cn("flex-1 h-[2px]", glass ? "bg-onPrimary/50" : "bg-primarySolid/50")} />
          <View className={cn("w-1.5 h-1.5 rounded-full", glass ? "bg-onPrimary" : "bg-primarySolid")} />
        </View>
        {dateText ? (
          <View className="flex-row items-center gap-1 mt-1.5">
            <Icon name="event" size={11} color={glass ? colors.onPrimary : colors.muted} />
            <Text className={cn("text-2xs font-semibold", soft)} numberOfLines={1}>
              {dateText}
            </Text>
          </View>
        ) : null}
      </View>

      <View className="flex-1 items-end">
        <View className="flex-row items-baseline gap-1" style={{ direction: "ltr" }}>
          <Text className={cn("text-xl font-bold", strong)}>{arriveTime}</Text>
          <Text className={cn("text-sm font-semibold", soft)}>{arrivePeriod}</Text>
        </View>
        <Text className={cn("text-sm font-bold mt-0.5", strong)} numberOfLines={1}>
          {toCity}
        </Text>
      </View>
    </View>
  );
}
