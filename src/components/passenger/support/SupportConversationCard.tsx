import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { SupportMessageStatusIcon } from "@/components/support/SupportMessageStatus";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import { formatRelativeDateTime } from "@/lib/dates";
import type { SupportConversation, SupportSender } from "@/lib/api/types";
import { deriveSupportMessageStatus } from "@/lib/support/messageStatus";
import { cn } from "@/utils/cn";
import { colors } from "@/utils/theme";

type Props = {
  conversation: SupportConversation;
  onPress?: () => void;
  /** Used by the owner's inbox, which navigates straight to the thread. */
  href?: string;
  /** Which side is reading — decides the unread count and whose ticks show. */
  viewer?: SupportSender;
};

const KIND_ICON: Record<string, IconName> = {
  image: "image",
  voice: "mic",
};

/** A row in a support inbox: topic, denormalised last-message preview, kind
 * icon, unread badge and — when the last message is the viewer's own — a
 * receipt tick. Mirrors Bazar56's ChatUserCard. */
export function SupportConversationCard({ conversation, onPress, href, viewer = "user" }: Props) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const isDesk = viewer === "assistant";
  const last = conversation.lastMessage ?? null;
  const unread = isDesk ? conversation.unreadForOwner ?? 0 : conversation.unreadForUser ?? 0;

  const handlerLabel =
    conversation.handledBy === "agent" ? t("support.agent") : t("support.waitingDesk");

  const previewText = last
    ? last.deleted
      ? t("support.deletedMessagePlaceholder")
      : last.kind === "voice"
        ? t("support.voiceMessage")
        : last.kind === "image" && !last.preview
          ? t("support.photoMessagePreview")
          : last.preview
    : t("support.threadEmpty");

  const previewIcon = last ? KIND_ICON[last.kind] : undefined;
  const isMine = last ? last.sender === viewer : false;
  const status =
    last && isMine && !last.deleted
      ? deriveSupportMessageStatus({
          messageAt: last.at,
          otherLastReadAt: conversation.otherLastReadAt,
          otherLastDeliveredAt: conversation.otherLastDeliveredAt,
        })
      : null;

  const handlePress = () => {
    if (onPress) {
      onPress();
      return;
    }
    if (href) router.push(href as Parameters<typeof router.push>[0]);
  };

  return (
    <Ripple
      onPress={handlePress}
      accessibilityLabel={conversation.topic}
      className="flex-row items-center gap-3 bg-card border border-border rounded-lg p-3.5 shadow-sm shadow-shadowColor"
    >
      <View className="w-11 h-11 rounded-full bg-primarySoft items-center justify-center">
        <Icon name="auto-awesome" size={20} color={colors.primary} />
      </View>

      <View className="flex-1">
        <View className="flex-row items-center gap-2">
          <Text className="flex-1 text-base-lg font-bold text-text" numberOfLines={1}>
            {conversation.topic}
          </Text>
          <Text className={cn("text-2xs", unread > 0 ? "text-primary font-bold" : "text-muted")}>
            {formatRelativeDateTime(last?.at ?? conversation.updatedAt, i18n.language)}
          </Text>
        </View>

        <View className="flex-row items-center gap-1.5 mt-0.5">
          {previewIcon ? <Icon name={previewIcon} size={13} color={colors.secText} /> : null}
          <Text
            className={cn("flex-1 text-sm", unread > 0 ? "text-text font-semibold" : "text-secText")}
            numberOfLines={1}
          >
            {previewText}
          </Text>
          {unread > 0 ? (
            <View className="min-w-5 h-5 px-1.5 rounded-full bg-primarySolid items-center justify-center">
              <Text className="text-2xs font-bold text-onPrimary">{unread}</Text>
            </View>
          ) : status ? (
            <SupportMessageStatusIcon status={status} />
          ) : null}
        </View>

        <View className="flex-row items-center gap-1.5 mt-1.5">
          <View
            className={cn(
              "w-1.5 h-1.5 rounded-full",
              conversation.handledBy === "agent" ? "bg-success" : "bg-primarySolid",
            )}
          />
          <Text className="text-2xs text-muted">{handlerLabel}</Text>
        </View>
      </View>

      <Icon name="chevron-right" size={20} color={colors.muted} />
    </Ripple>
  );
}
