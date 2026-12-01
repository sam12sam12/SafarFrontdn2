import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

const DEFAULT_MOUNT_DELAY_MS = 300;

/** true once this screen (or the part of it wrapped by this hook) has been
 * focused at least once, and stays true forever after — the "load once,
 * then keep mounted" pattern Expo Router's native tabs docs recommend.
 * Native tabs mount every tab eagerly at launch (a native SwiftUI/Compose
 * requirement, not something JS can defer), so without this every tab's
 * heavy content would render immediately on app start instead of only the
 * one the user is actually looking at.
 *
 * Mounting is deferred until the JS thread goes idle (the tab/nav
 * transition's own work has drained off the queue), plus a small buffer —
 * otherwise the heavy content mounts mid-transition and competes with it
 * for the JS thread, causing the animation to stutter. `InteractionManager`
 * used to be the tool for this but is deprecated in favor of the
 * (now RN-native) web-standard `requestIdleCallback`.
 *
 * @param duration extra buffer (ms) after the JS thread goes idle before
 * mounting — bump this per-caller to intentionally hold the placeholder/
 * skeleton on screen longer. Defaults to 300ms. */
export const useLazyMount = (duration: number = DEFAULT_MOUNT_DELAY_MS) => {
  const [hasMounted, setHasMounted] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let timeoutId: ReturnType<typeof setTimeout>;

      const idleHandle = requestIdleCallback(() => {
        timeoutId = setTimeout(() => setHasMounted(true), duration);
      });

      return () => {
        cancelIdleCallback(idleHandle);
        clearTimeout(timeoutId);
      };
    }, [duration]),
  );

  return hasMounted;
};
