import { FlashList, type FlashListProps, type FlashListRef } from "@shopify/flash-list";
import { useMemo, useRef, type ReactElement, type ReactNode } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useScrollDirectionVisible } from "@/hooks/useScrollDirectionVisible";
import { useScrollToTopOnChange } from "@/hooks/useScrollToTopOnChange";
import { cn } from "@/utils/cn";

import { FloatingFooter } from "./FloatingFooter";
import ThemedRefreshControl from "./ThemedRefreshControl";

type Props<T> = Pick<
  FlashListProps<T>,
  "renderItem" | "keyExtractor" | "getItemType" | "onEndReached" | "extraData"
> & {
  data: T[];
  /** pinned chrome above the list — never scrolls away */
  header?: ReactNode;
  /** pinned bar below the list (unless `floatingFooter`) */
  footer?: ReactNode;
  /** float the footer over the list; it slides away while scrolling down */
  floatingFooter?: boolean;
  /** scrolls with the list: page title, filters, a hero card */
  listHeader?: ReactElement | null;
  listFooter?: ReactElement | null;
  empty?: ReactElement | null;
  /** vertical space between rows, in px */
  itemGap?: number;
  contentContainerClassName?: string;
  className?: string;
  background?: string;
  topInset?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  /** Changes whenever the main filters/sort/search change: the list jumps back
   * to the top (debounced, unanimated) so new results are not shown from the
   * previous scroll offset. See useScrollToTopOnChange. */
  scrollKey?: unknown;
  keyboardShouldPersistTaps?: "always" | "never" | "handled";
};

/** A virtualized screen body — the list twin of `Screen`. Every long list in
 * the app goes through here, so rows mount as they come into view, scroll
 * position and recycled cells are owned by FlashList instead of the JS thread,
 * and pull-to-refresh, safe-area insets, pinned headers and the shy floating
 * footer behave exactly as they do on the non-list screens. */
export function ScreenList<T>({
  data,
  renderItem,
  keyExtractor,
  getItemType,
  onEndReached,
  extraData,
  header,
  footer,
  floatingFooter = false,
  listHeader,
  listFooter,
  empty,
  itemGap = 0,
  contentContainerClassName,
  className,
  background = "bg-mainBack",
  topInset = true,
  refreshing,
  onRefresh,
  scrollKey,
  keyboardShouldPersistTaps = "handled",
}: Props<T>) {
  const insets = useSafeAreaInsets();
  const { visible: footerVisible, handleScroll } = useScrollDirectionVisible();
  const listRef = useRef<FlashListRef<T>>(null);
  useScrollToTopOnChange(listRef, scrollKey);

  // The content container's horizontal gutter must not box the scrolling
  // header: bleed it out by the same amount, then re-apply the gutter inside
  // so the header's backgrounds/reach can touch the screen edges while its
  // content stays aligned with the rows. Without this the gutter is dead
  // space on both sides of anything that scrolls horizontally in the header.
  const headerBleed = useMemo(() => {
    const match = contentContainerClassName?.match(/(?:^|\s)px-(\d+(?:\.\d+)?)(?:\s|$)/);
    return match ? Number(match[1]) * 4 : 0;
  }, [contentContainerClassName]);

  // a stable spacer component so FlashList does not remount rows on re-render
  const Separator = useMemo(() => {
    function ItemGap() {
      return <View style={{ height: itemGap }} />;
    }
    return ItemGap;
  }, [itemGap]);

  return (
    <View
      className={cn("flex-1", background, className)}
      style={topInset ? { paddingTop: insets.top } : undefined}
    >
      {header}

      <FlashList
        ref={listRef}
        data={data}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        getItemType={getItemType}
        extraData={extraData}
        ItemSeparatorComponent={itemGap > 0 ? Separator : undefined}
        ListHeaderComponent={
          listHeader && headerBleed > 0 ? (
            <View
              style={{
                marginHorizontal: -headerBleed,
                paddingHorizontal: headerBleed,
              }}
            >
              {listHeader}
            </View>
          ) : (
            listHeader
          )
        }
        ListFooterComponent={listFooter}
        ListEmptyComponent={empty}
        onEndReached={onEndReached}
        onEndReachedThreshold={0.5}
        onScroll={floatingFooter ? handleScroll : undefined}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps={keyboardShouldPersistTaps}
        contentContainerClassName={cn("pb-8", contentContainerClassName)}
        refreshControl={
          onRefresh ? (
            <ThemedRefreshControl
              refreshing={Boolean(refreshing)}
              onRefresh={onRefresh}
            />
          ) : undefined
        }
      />

      {footer ? (
        floatingFooter ? (
          <FloatingFooter visible={footerVisible}>{footer}</FloatingFooter>
        ) : (
          footer
        )
      ) : null}
    </View>
  );
}
