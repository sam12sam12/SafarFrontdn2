import { useMemo } from "react";

/** deep-equal, trimming every string first — a trailing-space-only edit
 * (or a field round-tripped through trim-on-blur) doesn't count as a
 * real change. */
function isEqualTrimmed(a: unknown, b: unknown): boolean {
  if (typeof a === "string" || typeof b === "string") {
    return (typeof a === "string" ? a.trim() : a) === (typeof b === "string" ? b.trim() : b);
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((v, i) => isEqualTrimmed(v, b[i]));
  }
  if (a && b && typeof a === "object" && typeof b === "object") {
    const keys = new Set([
      ...Object.keys(a as Record<string, unknown>),
      ...Object.keys(b as Record<string, unknown>),
    ]);
    return [...keys].every((key) =>
      isEqualTrimmed(
        (a as Record<string, unknown>)[key],
        (b as Record<string, unknown>)[key],
      ),
    );
  }
  return a === b;
}

/**
 * True only once the live form values genuinely differ (after trimming
 * strings) from what the form was last `reset()` to. Pair with
 * `useWatch({ control })` and `formState.defaultValues`.
 *
 * Unlike react-hook-form's own `formState.isDirty` (a plain deep-equal
 * against `defaultValues`), this treats a whitespace-only edit as no
 * change at all. Copied from Bazar56 so both apps behave identically.
 */
export function useHasChanges(values: unknown, defaultValues: unknown): boolean {
  return useMemo(() => !isEqualTrimmed(values, defaultValues), [values, defaultValues]);
}
