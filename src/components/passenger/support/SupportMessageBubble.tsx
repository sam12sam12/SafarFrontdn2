import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { SupportImageGrid } from "@/components/support/SupportImageGrid";
import { SupportMessageStatusIcon } from "@/components/support/SupportMessageStatus";
import { VoiceNoteBubble } from "@/components/support/VoiceNoteBubble";
import { Icon } from "@/components/ui/Icon";
import type { SupportMessage } from "@/lib/api/types";
import { parseDateTime } from "@/lib/dates";
import type { SupportMessageStatus } from "@/lib/support/messageStatus";
import { cn } from "@/utils/cn";
import { colors } from "@/utils/theme";

type Props = {
  message: SupportMessage;
  /** True when this bubble belongs to the signed-in side — the passenger's own
   * messages in their tab, the desk's own replies in the owner inbox. */
  isMine?: boolean;
  status?: SupportMessageStatus | null;
  /** Grouped date separator above this bubble, when the day changes. */
  dateLabel?: string;
};

function messageTime(iso: string) {
  if (!iso) return "";
  const parsed = parseDateTime(iso);
  return parsed.isValid() ? parsed.format("HH:mm") : "";
}

/** One chat bubble: text, photo grid, or voice note per `kind`. Own messages
 * sit right-aligned in the brand colour with a timestamp and receipt ticks;
 * the other side sits left-aligned on a card. A server-deleted message renders
 * the muted placeholder instead of its content, and an edited one carries a
 * small "edited" tag — neither is a local flag. */
export function SupportMessageBubble({ message, isMine = false, status, dateLabel }: Props) {
  const { t } = useTranslation();
  const isDeleted = Boolean(message.deletedAt);
  const images = isDeleted ? [] : message.images ?? [];
  const isImage = !isDeleted && message.kind === "image" && images.length > 0;
  const isVoice = !isDeleted && message.kind === "voice" && Boolean(message.audioUrl);
  const time = messageTime(message.at);

  const content = (
    <>
      {isImage ? (
        <View className="p-1">
          <SupportImageGrid images={images} dimmed={message.id.startsWith("pending-")} />
        </View>
      ) : null}

      {isVoice ? (
        <VoiceNoteBubble
          uri={message.audioUrl as string}
          durationSeconds={message.audioDurationSeconds}
          isUser={isMine}
        />
      ) : null}

      {isDeleted ? (
        <View className="flex-row items-center gap-1.5">
          <Icon name="block" size={14} color={colors.secText} />
          <Text className={cn("text-base-lg italic", isMine ? "text-onPrimary/80" : "text-secText")}>
            {t("support.deletedMessagePlaceholder")}
          </Text>
        </View>
      ) : message.text ? (
        <Text
          className={cn(
            "text-base-lg leading-5",
            isMine ? "text-onPrimary" : "text-text",
            isVoice && "mt-1.5",
            isImage && "mt-1.5",
          )}
        >
          {message.text}
        </Text>
      ) : null}

      {time ? (
        <View className="flex-row items-center justify-end mt-1">
          {message.editedAt && !isDeleted ? (
            <Text className={cn("text-2xs italic mr-1", isMine ? "text-onPrimary/70" : "text-muted")}>
              {t("support.editedLabel")}
            </Text>
          ) : null}
          <Text className={cn("text-2xs", isMine ? "text-onPrimary/70" : "text-muted")}>{time}</Text>
          {isMine && status ? <SupportMessageStatusIcon status={status} onBrand /> : null}
        </View>
      ) : null}
    </>
  );

  return (
    <View>
      {dateLabel ? (
        <View className="items-center my-2">
          <View className="bg-elevated border border-border rounded-full px-3 py-1">
            <Text className="text-2xs font-semibold text-secText">{dateLabel}</Text>
          </View>
        </View>
      ) : null}

      {isMine ? (
        <View className="flex-row justify-end mb-3">
          <View
            className={cn(
              "max-w-[82%] rounded-2xl rounded-tr-sm bg-primarySolid px-3.5 py-2.5",
              isImage && "w-[72%] p-0 pb-2",
            )}
          >
            {content}
          </View>
        </View>
      ) : (
        <View className="flex-row items-end gap-2 mb-3">
          <View className="w-8 h-8 rounded-full bg-primarySoft items-center justify-center">
            <Icon name="support-agent" size={16} color={colors.primary} />
          </View>
          <View
            className={cn(
              "max-w-[82%] rounded-2xl rounded-bl-sm bg-card border border-border px-3.5 py-2.5",
              "shadow-sm shadow-shadowColor",
              isImage && "w-[72%] p-0 pb-2",
            )}
          >
            <Text className="text-2xs font-semibold text-primary mb-1">{t("support.agent")}</Text>
            {content}
          </View>
        </View>
      )}
    </View>
  );
}
