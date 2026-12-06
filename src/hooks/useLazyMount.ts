import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

const DEFAULT_MOUNT_DELAY_MS = 100;
/** Hard cap on waiting for an idle window before the section mounts anyway. */
const IDLE_FALLBACK_MS = 600;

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
      let timeoutId: ReturnType<typeof setTimeout> | undefined;

      const idleHandle = requestIdleCallback(() => {
        timeoutId = setTimeout(() => setHasMounted(true), duration);
      });
      // A browser tab that is hidden or throttled can hold idle callbacks back
      // indefinitely — never leave a section unmounted because the main thread
      // never reported itself idle.
      const fallbackId = setTimeout(() => setHasMounted(true), duration + IDLE_FALLBACK_MS);

      return () => {
        cancelIdleCallback(idleHandle);
        if (timeoutId) clearTimeout(timeoutId);
        clearTimeout(fallbackId);
      };
    }, [duration]),
  );

  return hasMounted;
}
