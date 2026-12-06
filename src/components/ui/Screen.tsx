import type { ReactNode } from "react";
import { ScrollView, View } from "react-native";

import { useScrollDirectionVisible } from "@/hooks/useScrollDirectionVisible";
import { cn } from "@/utils/cn";

import { FloatingFooter } from "./FloatingFooter";
import ThemedRefreshControl from "./ThemedRefreshControl";

type Props = {
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  scroll?: boolean;
  /** light background screens (hero/onboarding) can opt out */
  background?: string;
  /** Screen chrome pinned above the scroll area — a header passed here never
   * scrolls away with the content. */
  header?: ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
  /** Pinned above the scroll view (trip action bars) instead of scrolling. */
  footer?: ReactNode;
  /** Floating CTA pill: slides off the edge while scrolling down, back on scroll up. */
  floatingFooter?: boolean;
};

export function Screen({
  children,
  className,
  contentClassName,
  scroll = true,
  background = "bg-mainBack",
  header,
  refreshing,
  onRefresh,
  footer,
  floatingFooter = false,
}: Props) {
  const { visible: footerVisible, handleScroll } = useScrollDirectionVisible();

  // Top and bottom system insets are applied once by the root layout / role
  // stack, so a screen (and the header pinned inside it) never pads again.
  return (
    <View className={cn("flex-1", background, className)}>
      {header}

      {scroll ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerClassName={cn("pb-28", contentClassName)}
          onScroll={floatingFooter ? handleScroll : undefined}
          scrollEventThrottle={16}
          refreshControl={
            onRefresh ? (
              <ThemedRefreshControl
                refreshing={Boolean(refreshing)}
                onRefresh={onRefresh}
              />
            ) : undefined
          }
        >
          {children}
        </ScrollView>
      ) : (
        <View className={cn("flex-1", contentClassName)}>{children}</View>
      )}

      {footer ? (
        floatingFooter ? (
          // floats over the page — never reserves layout height
          <FloatingFooter visible={footerVisible}>{footer}</FloatingFooter>
        ) : (
          footer
        )
      ) : null}
    </View>
  );
}
