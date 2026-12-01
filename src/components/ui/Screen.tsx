import type { ReactNode } from "react";
import { Animated, RefreshControl, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useCSSVariable } from "uniwind";

import { useHideOnScroll } from "@/hooks/useHideOnScroll";
import { cn } from "@/utils/cn";

const FLOATING_FOOTER = { position: "absolute", left: 0, right: 0, bottom: 0 } as const;

type Props = {
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  scroll?: boolean;
  topInset?: boolean;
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
  topInset = true,
  background = "bg-mainBack",
  header,
  refreshing,
  onRefresh,
  footer,
  floatingFooter = false,
}: Props) {
  const insets = useSafeAreaInsets();
  const [primary, card] = useCSSVariable(["--color-primary", "--color-card"]) as string[];
  const footerMotion = useHideOnScroll();

  return (
    <View
      className={cn("flex-1", background, className)}
      style={topInset ? { paddingTop: insets.top } : undefined}
    >
      {header}

      {scroll ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerClassName={cn("pb-28", contentClassName)}
          onScroll={floatingFooter ? footerMotion.onScroll : undefined}
          scrollEventThrottle={16}
          refreshControl={
            onRefresh ? (
              <RefreshControl
                refreshing={Boolean(refreshing)}
                onRefresh={onRefresh}
                tintColor={primary}
                colors={[primary]}
                progressBackgroundColor={card}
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
          <Animated.View
            // floats over the page — never reserves layout height
            style={[FLOATING_FOOTER, footerMotion.style]}
            pointerEvents={footerMotion.hidden ? "none" : "auto"}
            accessibilityElementsHidden={footerMotion.hidden}
            importantForAccessibility={footerMotion.hidden ? "no-hide-descendants" : "auto"}
          >
            {footer}
          </Animated.View>
        ) : (
          footer
        )
      ) : null}
    </View>
  );
}
