import { useState } from "react";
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

/** Frequently asked questions with their answers already in the bundle: a tap
 * expands the answer immediately, with no API call and no waiting. Only a
 * problem the passenger types goes to the owner. */
export function SupportFaqList({ items, onReveal }: Props) {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <View className="px-4 gap-2">
      {items.map((item) => {
        const open = openId === item.id;
        return (
          <View key={item.id} className="rounded-lg bg-card border border-border overflow-hidden">
            <Ripple
              onPress={() => {
                const next = open ? null : item.id;
                setOpenId(next);
                if (next) onReveal?.(item);
              }}
              accessibilityLabel={item.question}
              className="flex-row items-center gap-2.5 px-3.5 py-3"
            >
              <Icon name="help-outline" size={18} color={colors.primary} />
              <Text className="flex-1 text-base-lg font-semibold text-text">{item.question}</Text>
              <Icon name={open ? "expand-less" : "expand-more"} size={20} color={colors.muted} />
            </Ripple>
            {open ? (
              <View className="px-3.5 pb-3.5">
                <Text className="text-base text-secText leading-5">{item.answer}</Text>
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}
