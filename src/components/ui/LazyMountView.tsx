import type { ReactNode } from "react";
import { View } from "react-native";

import { useLazyMount } from "@/hooks/useLazyMount";

type Props = {
  children: ReactNode;
  /** shown in place of the content while it waits for its first mount — pass
   * the section's own skeleton so the space never looks empty. */
  placeholder?: ReactNode;
  /** className for the empty placeholder when no `placeholder` node is given. */
  placeholderClassName?: string;
  className?: string;
  /** extra delay (ms) on top of waiting for the JS thread to go idle. */
  duration?: number;
};

/** Defers a heavy section (a long list, a map, a manifest) until the screen has
 * actually been focused, instead of mounting it eagerly at launch or in the
 * middle of the navigation transition. Wrap the heavy part only — headers,
 * filters and the primary action stay mounted so the screen is usable at once. */
export function LazyMountView({
  children,
  placeholder,
  placeholderClassName = "flex-1",
  className,
  duration,
}: Props) {
  const hasMounted = useLazyMount(duration);

  if (!hasMounted) {
    return (
      <View className={placeholder ? className : placeholderClassName}>{placeholder ?? null}</View>
    );
  }

  return <View className={className}>{children}</View>;
}

export default LazyMountView;
