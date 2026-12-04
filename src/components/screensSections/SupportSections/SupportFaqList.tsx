import { FlashList } from "@shopify/flash-list";
import { Text, View } from "react-native";

import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import { colors } from "@/utils/theme";

export type FaqItem = { id: string; question: string; answer: string };

type Props = {
  items: FaqItem[];
  /** Lets the chat append the tapped question/answer as local bubbles. */
  onReveal?: (item: FaqItem) => void;
};

/** The bundled questions as a horizontal rail: one chip per question, the
 * answer drops into the thread below when it is tapped. Nothing to expand, no
 * second scroll area above the composer. */
export function SupportFaqList({ items, onReveal }: Props) {
  if (items.length === 0) return null;

  return (
    <View style={{ height: 44 }}>
      <FlashList
        data={items}
        horizontal
        keyExtractor={(item) => item.id}
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="px-4"
        ItemSeparatorComponent={ChipGap}
        renderItem={({ item }) => (
          <Ripple
            onPress={() => onReveal?.(item)}
            accessibilityLabel={item.question}
            className="flex-row items-center gap-2 rounded-full bg-card border border-border px-3.5 py-2"
          >
            <Icon name="help-outline" size={15} color={colors.primary} />
            <Text className="text-sm font-semibold text-text" numberOfLines={1}>
              {item.question}
            </Text>
          </Ripple>
        )}
      />
    </View>
  );
}

function ChipGap() {
  return <View style={{ width: 8 }} />;
}
