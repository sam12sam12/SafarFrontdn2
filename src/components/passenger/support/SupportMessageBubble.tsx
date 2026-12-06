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
 * sit right-aligned on the brand tint with the time and receipt ticks; the
 * other side sits left-aligned on a white card. 1:1 chats carry no per-message
 * avatar or sender label.
 *
 * The media layout is Bazar56's bubble exactly: the bubble itself carries no
 * padding, each section brings its own — the photo grid sits in a 4px frame at
 * a fixed 80% width (a text bubble only ever takes *up to* 80%), a caption
 * under it gets 12px side padding, and the time row tightens to match. */
export function SupportMessageBubble({ message, isMine = false, status, dateLabel }: Props) {
  const { t } = useTranslation();
  const isDeleted = Boolean(message.deletedAt);
  const images = isDeleted ? [] : (message.images ?? []);
  const isImage = !isDeleted && message.kind === "image" && images.length > 0;
  const isVoice = !isDeleted && message.kind === "voice" && Boolean(message.audioUrl);
  const time = messageTime(message.at);
  const body = isDeleted ? "" : (message.text ?? "");

  return (
    <View>
      {dateLabel ? (
        <View className="items-center my-2">
          <View className="bg-disable rounded-md px-3 py-1">
            <Text className="text-2xs font-semibold text-secText">{dateLabel}</Text>
          </View>
        </View>
      ) : null}

      <View className={cn("flex-row mb-1.5", isMine ? "justify-end" : "justify-start")}>
        <View
          className={cn(
            "overflow-hidden rounded-lg border",
            isMine
              ? "rounded-tr-none bg-primarySoft border-primaryBorder"
              : "rounded-tl-none bg-card border-border shadow-sm shadow-shadowColor",
            isImage ? "w-[80%]" : "max-w-[80%]",
          )}
        >
          {isImage ? (
            <View className="p-1">
              <SupportImageGrid
                images={images}
                dimmed={message.id.startsWith("pending-")}
              />
            </View>
          ) : null}

          {isVoice ? (
            <View className={cn("p-1", Boolean(body) && "pb-0")}>
              <VoiceNoteBubble uri={message.audioUrl as string} isUser={isMine} />
            </View>
          ) : null}

          {isDeleted ? (
            <View className="flex-row items-center gap-1.5 px-3.5 pt-2.5">
              <Icon name="block" size={14} color={colors.secText} />
              <Text className="text-base-lg italic text-secText">
                {t("support.deletedMessagePlaceholder")}
              </Text>
            </View>
          ) : body ? (
            <View className={isImage ? "px-3 pt-1.5" : "px-3.5 pt-2.5"}>
              <Text className="text-base-lg leading-5 text-text">{body}</Text>
            </View>
          ) : null}

          {time ? (
            <View
              className={cn(
                "flex-row items-center justify-end gap-1",
                isImage ? "px-3 pb-1.5 pt-1" : "px-3.5 pb-2 pt-0.5",
              )}
            >
              {message.editedAt && !isDeleted ? (
                <Text className="text-2xs italic text-secText">{t("support.editedLabel")}</Text>
              ) : null}
              <Text className="text-2xs text-secText">{time}</Text>
              {isMine && status ? <SupportMessageStatusIcon status={status} /> : null}
            </View>
          ) : null}
        </View>
      </View>
    </View>
  );
}
