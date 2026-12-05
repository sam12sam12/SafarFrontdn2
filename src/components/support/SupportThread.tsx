import { type ComponentRef, useEffect, useRef } from "react";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { useTranslation } from "react-i18next";

import { SupportMessageBubble } from "@/components/passenger/support/SupportMessageBubble";
import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import type { SupportMessage, SupportSender } from "@/lib/api/types";
import { addDaysISO, formatDateWithYear, isToday } from "@/lib/dates";
import {
  deriveSupportMessageStatus,
  type SupportMessageStatus,
} from "@/lib/support/messageStatus";
import { colors } from "@/utils/theme";

type BubbleRow = { message: SupportMessage; dateLabel?: string };

/** One pass over the page: the first message of each calendar day carries the
 * separator label. Pure and computed before render, so the render body never
 * reassigns a cursor variable. */
function withDateLabels(
  messages: SupportMessage[],
  label: (iso: string) => string,
): BubbleRow[] {
  let previousDay = "";
  return messages.map((message) => {
    const day = message.at ? message.at.slice(0, 10) : "";
    const dateLabel = day && day !== previousDay ? label(message.at) : undefined;
    if (day) previousDay = day;
    return { message, dateLabel };
  });
}

type Props = {
  messages: SupportMessage[];
  /** Extra local bubbles (FAQ answers) appended after the server history. */
  extra?: SupportMessage[];
  /** Shown before anything else — the desk's greeting. */
  greeting?: string;
  /** The just-sent message, until the thread refetch carries it. */
  pending?: string | null;
  loading?: boolean;
  /** Which side is reading. Determines which bubbles are "mine". */
  viewer?: SupportSender;
  /** The other side's watermarks, already viewer-relative (from the API). */
  otherLastReadAt?: string | null;
  otherLastDeliveredAt?: string | null;
  /** Older-page controls, rendered above the history. */
  hasOlder?: boolean;
  loadingOlder?: boolean;
  onLoadOlder?: () => void;
};

/** The scrollable history both support chats render: greeting, server
 * messages, local FAQ pairs, and the optimistic bubble, auto-scrolled to the
 * newest message. Day separators and read receipts are derived here, never
 * stored, exactly like Bazar56's ChatMessagesScreen. */
export function SupportThread({
  messages,
  extra = [],
  greeting,
  pending,
  loading,
  viewer = "user",
  otherLastReadAt,
  otherLastDeliveredAt,
  hasOlder,
  loadingOlder,
  onLoadOlder,
}: Props) {
  const { t, i18n } = useTranslation();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const newestId = messages[messages.length - 1]?.id ?? extra[extra.length - 1]?.id ?? pending;

  // Depend on the newest id, not the array length: loading an older page must
  // prepend without yanking the reader back to the bottom.
  useEffect(() => {
    const timer = setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 60);
    return () => clearTimeout(timer);
  }, [newestId]);

  const showPending =
    Boolean(pending) &&
    !messages.some((message) => message.sender === viewer && message.text === pending);

  function dayLabel(iso: string) {
    const day = iso.slice(0, 10);
    if (isToday(day)) return t("common.today");
    if (isToday(addDaysISO(day, 1))) return t("common.yesterday");
    return formatDateWithYear(day, i18n.language);
  }

  const renderMessage = (
    message: SupportMessage,
    options: { isMine: boolean; status?: SupportMessageStatus | null; dateLabel?: string },
  ) => (
    <SupportMessageBubble
      key={message.id}
      message={message}
      isMine={options.isMine}
      status={options.status}
      dateLabel={options.dateLabel}
    />
  );

  const rows = withDateLabels(messages, dayLabel);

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
          message={{ id: "greeting", sender: "assistant", kind: "text", text: greeting, at: "" }}
        />
      ) : null}

      {hasOlder && onLoadOlder ? (
        <View className="items-center py-2">
          <Ripple
            onPress={onLoadOlder}
            disabled={loadingOlder}
            className="px-3 py-1.5 rounded-full border border-border bg-card"
          >
            <Text className="text-2xs font-semibold text-secText">
              {loadingOlder ? t("support.loadingOlder") : t("support.loadOlder")}
            </Text>
          </Ripple>
        </View>
      ) : null}

      {loading && messages.length === 0 ? (
        <View className="items-center py-6">
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : null}

      {rows.map(({ message, dateLabel }) => {
        const isMine = message.sender === viewer;

        const status = isMine
          ? deriveSupportMessageStatus({
              isPending: message.id.startsWith("pending-"),
              messageAt: message.at,
              otherLastReadAt,
              otherLastDeliveredAt,
            })
          : null;

        return renderMessage(message, { isMine, status, dateLabel });
      })}

      {extra.map((message) =>
        renderMessage(message, { isMine: message.sender === viewer }),
      )}

      {showPending ? (
        <SupportMessageBubble
          message={{
            id: "pending",
            sender: viewer,
            kind: "text",
            text: pending as string,
            at: new Date().toISOString(),
          }}
          isMine
          status="pending"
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
