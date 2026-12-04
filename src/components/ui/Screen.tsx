import type { ReactNode } from "react";
import { RefreshControl, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useCSSVariable } from "uniwind";

import { useScrollDirectionVisible } from "@/hooks/useScrollDirectionVisible";
import { cn } from "@/utils/cn";

import { FloatingFooter } from "./FloatingFooter";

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
  const { visible: footerVisible, handleScroll } = useScrollDirectionVisible();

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
          onScroll={floatingFooter ? handleScroll : undefined}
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
          // floats over the page — never reserves layout height
          <FloatingFooter visible={footerVisible}>{footer}</FloatingFooter>
        ) : (
          footer
        )
      ) : null}
    </View>
  );
}
