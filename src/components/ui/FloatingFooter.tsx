import type { ReactNode } from "react";
import Animated, { useAnimatedStyle, withTiming } from "react-native-reanimated";

const FLOATING = { position: "absolute", left: 0, right: 0, bottom: 0 } as const;

type Props = {
  /** the shy-FAB boolean from `useScrollDirectionVisible`: fades and dips out
   * while the page scrolls down, comes straight back on scroll up. */
  visible: boolean;
  children: ReactNode;
};

/** A CTA pill that floats over the page, never reserving layout height. Shared
 * by `Screen` (scroll view) and `ScreenList` (FlashList) so both screens move
 * it identically. */
export function FloatingFooter({ visible, children }: Props) {
  const style = useAnimatedStyle(() => ({
    opacity: withTiming(visible ? 1 : 0, { duration: 200 }),
    transform: [{ translateY: withTiming(visible ? 0 : 24, { duration: 200 }) }],
  }));

  return (
    <Animated.View
      style={[FLOATING, style]}
      pointerEvents={visible ? "auto" : "none"}
      accessibilityElementsHidden={!visible}
      importantForAccessibility={visible ? "auto" : "no-hide-descendants"}
    >
      {children}
    </Animated.View>
  );
}
