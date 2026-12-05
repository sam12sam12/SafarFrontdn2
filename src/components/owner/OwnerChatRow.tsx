import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { SupportMessageStatusIcon } from "@/components/support/SupportMessageStatus";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import type { SupportConversation } from "@/lib/api/types";
import { formatChatTimestamp } from "@/lib/dates";
import { initialsOf } from "@/lib/format";
import { deriveSupportMessageStatus } from "@/lib/support/messageStatus";
import { cn } from "@/utils/cn";
import { colors } from "@/utils/theme";

const KIND_ICON: Record<string, IconName> = {
  image: "image",
  voice: "mic",
};

/** One row of the owner inbox, laid out as a chat list: avatar, contact name,
 * last-message line, time at the top-right and a brand unread count. Tapping
 * opens the thread. */
export function OwnerChatRow({ conversation }: { conversation: SupportConversation }) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const last = conversation.lastMessage ?? null;
  const unread = conversation.unreadForOwner ?? 0;
  const name = conversation.passengerName ?? t("owner.chat.passenger");

  const previewText = last
    ? last.deleted
      ? t("support.deletedMessagePlaceholder")
      : last.kind === "voice"
        ? t("support.voiceMessage")
        : last.kind === "image" && !last.preview
          ? t("support.photoMessagePreview")
          : last.preview
    : conversation.topic;

  const previewIcon = last ? KIND_ICON[last.kind] : undefined;
  const isMine = last?.sender === "assistant";
  const status =
    last && isMine && !last.deleted
      ? deriveSupportMessageStatus({
          messageAt: last.at,
          otherLastReadAt: conversation.otherLastReadAt,
          otherLastDeliveredAt: conversation.otherLastDeliveredAt,
        })
      : null;

  return (
    <Ripple
      onPress={() => router.push(`/owner/chat/${conversation.id}`)}
      accessibilityLabel={name}
      className="flex-row items-center gap-3 bg-card pl-4 pr-3 py-2.5 border-b border-secBorder"
    >
      <View className="w-12 h-12 rounded-full bg-primarySoft items-center justify-center">
        <Text className="text-base-lg font-semibold text-primary">{initialsOf(name)}</Text>
      </View>

      <View className="flex-1 min-w-0 py-0.5">
        <View className="flex-row items-center gap-2">
          <Text className="flex-1 text-base-lg font-bold text-text" numberOfLines={1}>
            {name}
          </Text>
          <Text
            className={cn(
              "text-2xs",
              unread > 0 ? "font-semibold text-primary" : "text-secText",
            )}
          >
            {formatChatTimestamp(last?.at ?? conversation.updatedAt, i18n.language)}
          </Text>
        </View>

        <View className="flex-row items-center gap-1.5 mt-0.5">
          {previewIcon ? <Icon name={previewIcon} size={13} color={colors.secText} /> : null}
          <Text
            className={cn(
              "flex-1 text-sm",
              unread > 0 ? "font-semibold text-text" : "text-secText",
            )}
            numberOfLines={1}
          >
            {isMine ? `${t("owner.chat.you")}: ` : ""}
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
      </View>
    </Ripple>
  );
}
