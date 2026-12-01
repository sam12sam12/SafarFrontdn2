import { ReactNode, useEffect, useState } from "react";
import {
  Animated,
  Easing,
  I18nManager,
  StyleProp,
  View,
  ViewStyle,
  useWindowDimensions,
} from "react-native";

/** `transform: translateX` always moves in raw screen-pixel space — it
 * doesn't get auto-mirrored the way `flexDirection: "row"` does under RTL.
 * The row's children DO auto-reverse order in RTL, so sliding to
 * `activeIndex` needs the opposite sign from what LTR needs to land on the
 * same (now-mirrored) slot. RTL/LTR-ness only ever changes via a full
 * reload (see `changeAppLanguage.ts`), so this is safe to resolve once. */
const DIRECTION_SIGN = I18nManager.isRTL ? 1 : -1;

export interface AnimatedTabPanelItem<T extends string | number> {
  key: T;
  content: ReactNode;
}

interface Props<T extends string | number> {
  tabs: AnimatedTabPanelItem<T>[];
  activeTab: T;
  /** style for the outer clipping container — defaults to just clipping;
   * pass `{ flex: 1 }` when this should fill the remaining screen (e.g. a
   * tab screen), leave it off for content-driven-height contexts (e.g.
   * inside a BottomSheetScrollView). */
  style?: StyleProp<ViewStyle>;
}

/** the sliding content that pairs with SegmentedTabs (or any tab switcher)
 * — managed the same way TabNavigator drives its content row: a row fixed
 * at `width * tabs.length` with one width-wide slot reserved per tab by
 * index (not by measured layout), animated via a single Animated.Value
 * driven off activeTab's index. Each tab's panel lazily mounts the first
 * time it's selected, then stays mounted (so revisiting a tab never
 * re-renders it from scratch) — slots that haven't been visited yet stay
 * reserved but empty, so the row's width/positions never depend on which
 * tabs happen to have rendered. */
export default function AnimatedTabPanels<T extends string | number>({
  tabs,
  activeTab,
  style,
}: Props<T>) {
  const { width } = useWindowDimensions();
  const activeIndex = tabs.findIndex((tab) => tab.key === activeTab);

  const [loadedTabs, setLoadedTabs] = useState<T[]>([activeTab]);
  const [contentPosition] = useState(
    () => new Animated.Value(activeIndex * width * DIRECTION_SIGN),
  );
  // "adjust state during render" (not an effect) for the classic
  // derived-state-from-a-prop case — see https://react.dev/learn/you-might-not-need-an-effect
  const [trackedTab, setTrackedTab] = useState(activeTab);
  if (activeTab !== trackedTab) {
    setTrackedTab(activeTab);
    if (!loadedTabs.includes(activeTab)) {
      setLoadedTabs([...loadedTabs, activeTab]);
    }
  }

  useEffect(() => {
    Animated.timing(contentPosition, {
      toValue: activeIndex * width * DIRECTION_SIGN,
      duration: 280,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  }, [activeIndex, width, contentPosition]);

  return (
    <View style={[{ overflow: "hidden" }, style]}>
      <Animated.View
        style={[
          { flexDirection: "row", width: width * tabs.length },
          style,
          { transform: [{ translateX: contentPosition }] },
        ]}
      >
        {tabs.map((tab) => (
          <View key={tab.key} style={{ width }}>
            {loadedTabs.includes(tab.key) ? tab.content : null}
          </View>
        ))}
      </Animated.View>
    </View>
  );
}
