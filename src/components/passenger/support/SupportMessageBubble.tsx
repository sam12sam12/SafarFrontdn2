import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { VoiceNoteBubble } from "@/components/support/VoiceNoteBubble";
import { Icon } from "@/components/ui/Icon";
import type { SupportMessage } from "@/lib/api/types";
import { cn } from "@/utils/cn";
import { colors } from "@/utils/theme";

type Props = {
  message: SupportMessage;
};

/** One chat bubble. The passenger's own messages sit right-aligned in the brand
 * colour; the desk's replies (the owner's account) sit left-aligned on a card,
 * with a voice note rendered playable when the message is one. */
export function SupportMessageBubble({ message }: Props) {
  const { t } = useTranslation();
  const isUser = message.sender === "user";

  if (isUser) {
    return (
      <View className="flex-row justify-end mb-3">
        <View className="max-w-[82%] rounded-2xl rounded-tr-sm bg-primarySolid px-4 py-3">
          {message.audioUrl ? (
            <VoiceNoteBubble
              uri={message.audioUrl}
              durationSeconds={message.audioDurationSeconds}
              isUser
            />
          ) : null}
          {message.text ? (
            <Text
              className={cn("text-base-lg text-onPrimary leading-5", message.audioUrl && "mt-1.5")}
            >
              {message.text}
            </Text>
          ) : null}
        </View>
      </View>
    );
  }

  return (
    <View className="flex-row items-end gap-2 mb-3">
      <View className="w-8 h-8 rounded-full bg-primarySoft items-center justify-center">
        <Icon name="support-agent" size={16} color={colors.primary} />
      </View>
      <View
        className={cn(
          "max-w-[82%] rounded-2xl rounded-bl-sm bg-card border border-border px-4 py-3",
          "shadow-sm shadow-shadowColor",
        )}
      >
        <Text className="text-2xs font-semibold text-primary mb-1">{t("support.agent")}</Text>
        {message.audioUrl ? (
          <VoiceNoteBubble
            uri={message.audioUrl}
            durationSeconds={message.audioDurationSeconds}
            isUser={false}
          />
        ) : null}
        {message.text ? (
          <Text
            className={cn("text-base-lg text-text leading-5", message.audioUrl && "mt-1.5")}
          >
            {message.text}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
