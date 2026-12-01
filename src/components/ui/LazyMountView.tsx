import type { ReactNode } from "react";
import { View } from "react-native";

import { useLazyMount } from "@/hooks/useLazyMount";

type Props = {
  children: ReactNode;
  /** className for the empty placeholder shown before first focus —
   * defaults to a plain flex-filling box. */
  placeholderClassName?: string;
  /** extra delay (ms) before mounting the real content, on top of waiting
   * for the JS thread to go idle — bump this to intentionally hold a
   * screen's placeholder on screen longer. */
  duration?: number;
  className?: string;
};

/** wraps a tab's heavy content (a list, a section, ...) so it only mounts the
 * first time the tab is actually focused instead of eagerly at launch like
 * every native tab does. Deliberately never wraps a whole screen: the header,
 * search row and filters stay mounted so the user always sees something while
 * the list below settles in. */
export default function LazyMountView({
  children,
  placeholderClassName = "flex-1",
  duration,
  className,
}: Props) {
  const hasMounted = useLazyMount(duration);

  if (!hasMounted) {
    return <View className={placeholderClassName} />;
  }

  return <View className={`flex-1 ${className}`}>{children}</View>;
}
