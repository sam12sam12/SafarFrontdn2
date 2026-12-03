import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

const DEFAULT_MOUNT_DELAY_MS = 100;

/** true once the screen holding this hook has been focused at least once, and
 * stays true forever after — the "load once, then keep mounted" pattern.
 *
 * Mounting waits for the JS thread to go idle (the navigation transition's own
 * work has drained off the queue), then a small buffer, so heavy content never
 * mounts mid-transition and competes with the animation for the JS thread.
 * `InteractionManager` used to be the tool for this but is deprecated in favour
 * of the web-standard `requestIdleCallback` that React Native now ships.
 *
 * @param duration extra buffer (ms) after the JS thread goes idle before
 * mounting. Defaults to 100ms.
 */
export function useLazyMount(duration: number = DEFAULT_MOUNT_DELAY_MS) {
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
}
