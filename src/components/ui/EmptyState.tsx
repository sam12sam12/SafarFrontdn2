import { MotiView } from "moti";
import { Text, useWindowDimensions, View } from "react-native";

import { cn } from "@/utils/cn";
import { timingTransition } from "@/utils/helpers/motiTransitions";
import { colors } from "@/utils/theme";
import { AppButton } from "./AppButton";
import { Icon, type IconName } from "./Icon";

type Props = {
  icon?: IconName;
  title: string;
  description?: string;
  /** CTA under the copy — both must be given for it to render. */
  actionLabel?: string;
  onAction?: () => void;
  /** "center" (default) fills the leftover viewport height, for a whole
   * screen with nothing in it; "top" renders at natural size under a header,
   * e.g. an empty filter result beneath the filter row. */
  position?: "center" | "top";
};

/** Generic empty state — icon badge, title, description and an optional
 * call to action. Same shape everywhere: no results, an entity that went
 * away, an empty board. Only ever render this once the data has settled —
 * never while the query is still loading (skeletons own that moment). */
export function EmptyState({
  icon = "inbox",
  title,
  description,
  actionLabel,
  onAction,
  position = "center",
}: Props) {
  const { height } = useWindowDimensions();

  return (
    <View
      className={cn(
        "flex-1 items-center px-6",
        position === "center" ? "justify-center" : "justify-start py-8",
      )}
      style={position === "center" ? { minHeight: height * 0.55 } : undefined}
    >
      <MotiView
        from={{ opacity: 0, scale: 0.92, translateY: 8 }}
        animate={{ opacity: 1, scale: 1, translateY: 0 }}
        transition={timingTransition(250)}
        className="items-center"
      >
        <View className="w-20 h-20 rounded-full items-center justify-center bg-primarySolid/10">
          <Icon name={icon} size={34} color={colors.primary} />
        </View>
        <Text className="text-lg font-bold text-text mt-5 text-center">{title}</Text>
        {description ? (
          <Text className="text-base text-secText text-center mt-2 leading-6 max-w-72">
            {description}
          </Text>
        ) : null}
        {actionLabel && onAction ? (
          <AppButton
            label={actionLabel}
            onPress={onAction}
            size="sm"
            className="mt-6 px-6"
          />
        ) : null}
      </MotiView>
    </View>
  );
}
