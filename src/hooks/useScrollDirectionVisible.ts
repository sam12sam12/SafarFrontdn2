import { useRef, useState } from "react";
import { type NativeScrollEvent, type NativeSyntheticEvent } from "react-native";

/** wraps a scroll handler to also derive "should a shy FAB/footer be visible
 * right now" — scrolling down past a small threshold hides it, scrolling up
 * (or still within `stickyThreshold` of the top) reveals it. The wrapped
 * `onScroll` still fires first on every event, so whatever it already does
 * (sticky tab bar calc, pagination, ...) keeps working unchanged; this only
 * adds the direction tracking on top.
 *
 * `stickyThreshold` (default 0, i.e. only the very top) is what a header
 * overlay passes its own measured height as — until the list has actually
 * scrolled past where the header was covering it, a stray few-pixel scroll
 * shouldn't hide it and leave a gap where it used to be; direction-based
 * hide/reveal only kicks in once scrolled further than that.
 *
 * `onScroll` is optional: a floating CTA only needs the direction, not the
 * event.
 *
 * To reset the tracked direction when the list itself remounts (e.g. a
 * `key={viewMode}` toggle), remount whatever calls this hook alongside it,
 * rather than reaching into this hook's internals. */
export function useScrollDirectionVisible(
  onScroll?: (event: NativeSyntheticEvent<NativeScrollEvent>) => void,
  stickyThreshold = 0,
) {
  const [visible, setVisible] = useState(true);
  const lastY = useRef(0);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    onScroll?.(event);
    const y = event.nativeEvent.contentOffset.y;
    const diff = y - lastY.current;
    lastY.current = y;
    if (y <= stickyThreshold) setVisible(true);
    else if (diff > 4) setVisible(false);
    else if (diff < -4) setVisible(true);
  };

  return { visible, handleScroll };
}
