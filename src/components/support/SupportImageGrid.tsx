import { Image } from "expo-image";
import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { ImageViewerModal } from "@/components/support/ImageViewerModal";
import { Ripple } from "@/components/ui/Ripple";
import { cn } from "@/utils/cn";

type Props = {
  images: string[];
  /** Set when the photo message is a pending optimistic row. */
  dimmed?: boolean;
};

/** 1/2/3/4-photo grid, ported from Bazar56's MessageImageGrid: a single photo
 * runs 4:3, two sit side by side 4:3, three are one tall photo next to two
 * stacked, four are a 2×2 square. Tiles butt together with a hairline gap and
 * tapping one opens the shared viewer at that photo's index. */
export function SupportImageGrid({ images, dimmed }: Props) {
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  const tile = (uri: string, index: number, className: string) => (
    <Ripple
      key={`${uri}-${index}`}
      onPress={() => setViewerIndex(index)}
      className={cn("rounded-md overflow-hidden bg-disable", className)}
    >
      <Image
        cachePolicy="disk"
        recyclingKey={uri}
        style={styles.fill}
        contentFit="cover"
        source={{ uri, width: 400, height: 400 }}
      />
    </Ripple>
  );

  const grid = (() => {
    if (images.length <= 1) {
      return (
        <View style={[styles.fill, styles.ratio43]}>{tile(images[0] ?? "", 0, "flex-1")}</View>
      );
    }

    if (images.length === 2) {
      return (
        <View style={[styles.row, styles.ratio43]}>
          {images.slice(0, 2).map((uri, index) => tile(uri, index, "flex-1"))}
        </View>
      );
    }

    if (images.length === 3) {
      return (
        <View style={[styles.row, styles.square]}>
          {tile(images[0] ?? "", 0, "flex-1")}
          <View style={[styles.column, styles.flex]}>
            {images.slice(1, 3).map((uri, index) => tile(uri, index + 1, "flex-1"))}
          </View>
        </View>
      );
    }

    return (
      <View style={styles.square}>
        <View style={[styles.row, styles.flex]}>
          {images.slice(0, 2).map((uri, index) => tile(uri, index, "flex-1"))}
        </View>
        <View style={[styles.row, styles.flex]}>
          {images.slice(2, 4).map((uri, index) => tile(uri, index + 2, "flex-1"))}
        </View>
      </View>
    );
  })();

  return (
    <View style={dimmed ? { opacity: 0.7 } : undefined}>
      {grid}
      <ImageViewerModal
        visible={viewerIndex !== null}
        images={images}
        initialIndex={viewerIndex ?? 0}
        onClose={() => setViewerIndex(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { width: "100%", height: "100%" },
  flex: { flex: 1 },
  row: { flexDirection: "row", gap: 2, width: "100%" },
  column: { flexDirection: "column", gap: 2 },
  ratio43: { aspectRatio: 4 / 3 },
  square: { width: "100%", aspectRatio: 1, gap: 2 },
});
