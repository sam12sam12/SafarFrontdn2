import { Zoomable } from "@likashefqet/react-native-image-zoom";
import { Image } from "expo-image";
import { useState, type ComponentType, type ReactNode } from "react";
import {
  I18nManager,
  Modal,
  Platform,
  ScrollView,
  type StyleProp,
  Text,
  View,
  type ViewStyle,
  useWindowDimensions,
} from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import { colors } from "@/utils/theme";

type Props = {
  visible: boolean;
  images: string[];
  initialIndex?: number;
  onClose: () => void;
};

type PagerViewProps = {
  style?: StyleProp<ViewStyle>;
  initialPage?: number;
  layoutDirection?: "ltr" | "rtl";
  onPageSelected?: (event: { nativeEvent: { position: number } }) => void;
  children: ReactNode;
};

/** `react-native-pager-view` builds its commands through react-native-web's
 * codegen shim, which is not a function in the browser — so it is only
 * `require`d on native. Metro still links it into the web graph, but a module
 * only executes when it is actually required, so the browser never evaluates
 * it. On web the pages are a paging ScrollView instead. */
function loadNativePager(): ComponentType<PagerViewProps> | null {
  if (Platform.OS === "web") return null;
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require("react-native-pager-view").default as ComponentType<PagerViewProps>;
}

const NativePager = loadNativePager();

/** Full-screen photo viewer, ported from Bazar56: a pager of pinch/double-tap
 * zoomable photos with a `1/4` counter and a close chip. Each photo is laid
 * out at the window size so `contain` never letterboxes a page. */
export function ImageViewerModal({ visible, images, initialIndex = 0, onClose }: Props) {
  const { width, height } = useWindowDimensions();
  const [index, setIndex] = useState(initialIndex);
  const isWeb = Platform.OS === "web";

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent={!isWeb}
      onRequestClose={onClose}
    >
      {/* Modal renders in its own native surface, so gesture-handler needs its
          own root here — the app-level one doesn't reach into it. */}
      <GestureHandlerRootView style={{ flex: 1 }}>
        <View className="flex-1 bg-black">
          {NativePager ? (
            <NativePager
              style={{ flex: 1 }}
              initialPage={initialIndex}
              layoutDirection={I18nManager.isRTL ? "rtl" : "ltr"}
              onPageSelected={(event) => setIndex(event.nativeEvent.position)}
            >
              {images.map((uri) => (
                <View key={uri} className="flex-1 items-center justify-center">
                  <Zoomable
                    minScale={1}
                    maxScale={3}
                    doubleTapScale={2.5}
                    isDoubleTapEnabled
                    style={{ width, height }}
                  >
                    <Image
                      cachePolicy="disk"
                      recyclingKey={uri}
                      style={{ width, height }}
                      contentFit="contain"
                      source={{ uri, width: 1200, height: 1200 }}
                    />
                  </Zoomable>
                </View>
              ))}
            </NativePager>
          ) : (
            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              contentOffset={{ x: initialIndex * width, y: 0 }}
              onMomentumScrollEnd={(event) =>
                setIndex(Math.round(event.nativeEvent.contentOffset.x / width))
              }
            >
              {images.map((uri) => (
                <View key={uri} style={{ width, height }} className="items-center justify-center">
                  <Image
                    cachePolicy="disk"
                    recyclingKey={uri}
                    style={{ width, height }}
                    contentFit="contain"
                    source={{ uri, width: 1200, height: 1200 }}
                  />
                </View>
              ))}
            </ScrollView>
          )}

          <View
            pointerEvents="box-none"
            className="absolute top-12 right-4 left-4 flex-row items-center justify-between"
          >
            <View className="px-3 py-1.5 rounded-full bg-black/50">
              <Text className="text-sm font-bold text-white">
                {index + 1}/{images.length}
              </Text>
            </View>
            <Ripple
              onPress={onClose}
              accessibilityLabel="Close"
              className="w-10 h-10 rounded-full bg-black/50 items-center justify-center"
            >
              <Icon name="close" size={20} color={colors.onPrimary} />
            </Ripple>
          </View>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
}
