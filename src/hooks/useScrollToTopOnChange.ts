import { RefObject, useEffect, useRef } from "react";

interface ScrollableToTop {
  scrollToTop: (params?: { animated?: boolean }) => void;
}

const SCROLL_DELAY_MS = 200;

/**
 * Scrolls `listRef` back to the top (no animation) `SCROLL_DELAY_MS` after
 * `value` changes — e.g. a filter/sort change shouldn't leave the user
 * scrolled deep into a now-different result set. Works with any ref
 * exposing `scrollToTop` (FlashList's own ref shape), so one hook covers
 * every list in the app.
 *
 * The delay is a debounce, not just a pause: each new change clears
 * whatever scroll was still pending and reschedules, so a burst of rapid
 * changes (e.g. several cache writes landing in quick succession) only
 * ever scrolls once, after things settle — not once per change.
 *
 * Skips the very first render — mounting a screen already starts at the
 * top, so there's nothing to scroll on `value`'s initial value.
 */
export function useScrollToTopOnChange<T extends ScrollableToTop>(
  listRef: RefObject<T | null>,
  value: unknown
) {
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const timeoutId = setTimeout(() => {
      listRef.current?.scrollToTop({ animated: false });
    }, SCROLL_DELAY_MS);
    return () => clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
}
