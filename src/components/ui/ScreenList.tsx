import { FlashList, type FlashListProps } from "@shopify/flash-list";
import { useMemo, type ReactElement, type ReactNode } from "react";
import { RefreshControl, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useCSSVariable } from "uniwind";

import { useScrollDirectionVisible } from "@/hooks/useScrollDirectionVisible";
import { cn } from "@/utils/cn";

import { FloatingFooter } from "./FloatingFooter";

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
  keyboardShouldPersistTaps = "handled",
}: Props<T>) {
  const insets = useSafeAreaInsets();
  const [primary, card] = useCSSVariable(["--color-primary", "--color-card"]) as string[];
  const { visible: footerVisible, handleScroll } = useScrollDirectionVisible();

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
        data={data}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        getItemType={getItemType}
        extraData={extraData}
        ItemSeparatorComponent={itemGap > 0 ? Separator : undefined}
        ListHeaderComponent={listHeader}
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
            <RefreshControl
              refreshing={Boolean(refreshing)}
              onRefresh={onRefresh}
              tintColor={primary}
              colors={[primary]}
              progressBackgroundColor={card}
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
