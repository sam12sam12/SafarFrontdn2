import { useCallback, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Platform,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";

import { useIsRTL } from "./useIsRTL";

type Options = {
  /** px of travel in one direction before the footer toggles */
  threshold?: number;
};

/**
 * Pinned-footer motion: a floating action pill slides out past the screen's
 * end edge as the page scrolls down and comes back on the first upward scroll
 * (and whenever the list is back at the top). Direction-aware, so it slides
 * right in LTR and left in RTL.
 */
export function useHideOnScroll({ threshold = 8 }: Options = {}) {
  const rtl = useIsRTL();
  const { width } = useWindowDimensions();
  const [hidden, setHidden] = useState(false);
  const [translateX] = useState(() => new Animated.Value(0));
  const [opacity] = useState(() => new Animated.Value(1));
  const hiddenRef = useRef(false);
  const lastY = useRef(0);

  // far enough that the pill fully clears the edge, whatever its width
  const distance = width + 48;
  // react-native-web has no native animated module; keep the JS driver there
  const useNativeDriver = Platform.OS !== "web";

  const animate = useCallback(
    (to: boolean) => {
      if (hiddenRef.current === to) return;
      hiddenRef.current = to;
      setHidden(to);
      Animated.parallel([
        Animated.timing(translateX, {
          toValue: to ? (rtl ? -distance : distance) : 0,
          duration: 240,
          easing: Easing.out(Easing.cubic),
          useNativeDriver,
        }),
        Animated.timing(opacity, {
          toValue: to ? 0 : 1,
          duration: to ? 140 : 200,
          useNativeDriver,
        }),
      ]).start();
    },
    [distance, opacity, rtl, translateX, useNativeDriver],
  );

  const onScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const y = event.nativeEvent.contentOffset.y;
      const delta = y - lastY.current;
      lastY.current = y;

      // Always visible at the head of the page.
      if (y <= 12) {
        animate(false);
        return;
      }
      if (hiddenRef.current) {
        if (delta < -threshold) animate(false);
        return;
      }
      if (delta > threshold && y > 48) animate(true);
    },
    [animate, threshold],
  );

  return {
    hidden,
    onScroll,
    style: { opacity, transform: [{ translateX }] },
  };
}
