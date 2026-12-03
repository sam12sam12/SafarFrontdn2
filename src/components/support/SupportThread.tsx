import { type ComponentRef, useEffect, useRef } from "react";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { useTranslation } from "react-i18next";

import { SupportMessageBubble } from "@/components/passenger/support/SupportMessageBubble";
import { Icon } from "@/components/ui/Icon";
import type { SupportMessage } from "@/lib/api/types";
import { colors } from "@/utils/theme";

type Props = {
  messages: SupportMessage[];
  /** Extra local bubbles (FAQ answers) appended after the server history. */
  extra?: SupportMessage[];
  /** Shown before anything else — the desk's greeting. */
  greeting?: string;
  /** The just-sent message, until the thread refetch carries it. */
  pending?: string | null;
  loading?: boolean;
};

/** The scrollable history both support chats render: greeting, server
 * messages, local FAQ pairs, and the optimistic bubble, auto-scrolled to the
 * newest message. */
export function SupportThread({ messages, extra = [], greeting, pending, loading }: Props) {
  const { t } = useTranslation();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    const timer = setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 60);
    return () => clearTimeout(timer);
  }, [messages.length, extra.length, pending]);

  const showPending =
    Boolean(pending) &&
    !messages.some((message) => message.sender === "user" && message.text === pending);

  return (
    <ScrollView
      ref={scrollRef}
      className="flex-1"
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerClassName="px-4 pt-3 pb-4"
    >
      {greeting ? (
        <SupportMessageBubble
          message={{ id: "greeting", sender: "assistant", text: greeting, at: "" }}
        />
      ) : null}

      {loading && messages.length === 0 ? (
        <View className="items-center py-6">
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : null}

      {messages.map((message) => (
        <SupportMessageBubble key={message.id} message={message} />
      ))}

      {extra.map((message) => (
        <SupportMessageBubble key={message.id} message={message} />
      ))}

      {showPending ? (
        <SupportMessageBubble
          message={{ id: "pending", sender: "user", text: pending as string, at: "" }}
        />
      ) : null}

      {!loading && messages.length === 0 && extra.length === 0 && !pending ? (
        <View className="items-center py-8 px-6">
          <Icon name="forum" size={26} color={colors.muted} />
          <Text className="text-base text-secText text-center mt-2">{t("support.threadEmpty")}</Text>
        </View>
      ) : null}
    </ScrollView>
  );
}
