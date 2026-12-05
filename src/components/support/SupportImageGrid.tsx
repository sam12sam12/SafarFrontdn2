import { Image } from "expo-image";
import { useState } from "react";
import { Modal, StyleSheet, Text, View } from "react-native";

import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import { colors } from "@/utils/theme";

type Props = {
  images: string[];
  /** Set when the photo message is a pending optimistic row. */
  dimmed?: boolean;
};

/** 1–4 photo WhatsApp-style grid (copied from Bazar56's MessageImageGrid).
 * Tapping any tile opens a full-screen viewer at that index. */
export function SupportImageGrid({ images, dimmed }: Props) {
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  const tile = (uri: string, index: number, style: object) => (
    <Ripple key={`${uri}-${index}`} onPress={() => setViewerIndex(index)} style={style} className="rounded-md bg-disable">
      <Image
        cachePolicy="disk"
        recyclingKey={uri}
        style={styles.fill}
        contentFit="cover"
        source={{ uri, width: 400, height: 400 }}
      />
    </Ripple>
  );

  let grid;
  if (images.length <= 1) {
    grid = <View style={[styles.fill, { aspectRatio: 4 / 3 }]}>{tile(images[0] ?? "", 0, styles.fill)}</View>;
  } else if (images.length === 2) {
    grid = (
      <View style={[styles.row, { aspectRatio: 4 / 3 }]}>
        {images.slice(0, 2).map((uri, index) => tile(uri, index, styles.flex))}
      </View>
    );
  } else if (images.length === 3) {
    grid = (
      <View style={[styles.row, { aspectRatio: 1 }]}>
        {tile(images[0] ?? "", 0, styles.flex)}
        <View style={[styles.flex, styles.gap]}>
          {images.slice(1, 3).map((uri, index) => tile(uri, index + 1, styles.flex))}
        </View>
      </View>
    );
  } else {
    grid = (
      <View style={{ width: "100%", aspectRatio: 1 }}>
        <View style={[styles.row, styles.flex]}>
          {images.slice(0, 2).map((uri, index) => tile(uri, index, styles.flex))}
        </View>
        <View style={[styles.row, styles.flex, styles.gap]}>
          {images.slice(2, 4).map((uri, index) => tile(uri, index + 2, styles.flex))}
        </View>
      </View>
    );
  }

  return (
    <View style={dimmed ? { opacity: 0.7 } : undefined}>
      {grid}
      <Modal
        visible={viewerIndex !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setViewerIndex(null)}
      >
        <View style={styles.viewer}>
          <Image
            style={styles.viewerImage}
            contentFit="contain"
            source={{ uri: images[viewerIndex ?? 0] }}
          />
          <Ripple
            onPress={() => setViewerIndex(null)}
            accessibilityLabel="Close"
            className="absolute top-12 right-5 w-10 h-10 rounded-full bg-black/60 items-center justify-center"
          >
            <Icon name="close" size={22} color={colors.onPrimary} />
          </Ripple>
          <View className="absolute bottom-12 left-0 right-0 items-center">
            <View className="bg-black/60 rounded-full px-3 py-1">
              <Text className="text-2xs text-white">
                {(viewerIndex ?? 0) + 1} / {images.length}
              </Text>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { width: "100%", height: "100%" },
  flex: { flex: 1 },
  row: { flexDirection: "row", gap: 2, width: "100%" },
  gap: { gap: 2 },
  viewer: { flex: 1, backgroundColor: "rgba(0,0,0,0.95)" },
  viewerImage: { flex: 1, width: "100%" },
});
