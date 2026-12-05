import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { KeyboardStickyView } from "react-native-keyboard-controller";

import { SupportFaqList } from "@/components/screensSections/SupportSections/SupportFaqList";
import { ChatComposer } from "@/components/support/ChatComposer";
import { SupportThread } from "@/components/support/SupportThread";
import type { useSupportChat } from "@/hooks/useSupportChat";
import { requireAuth } from "@/lib/auth/requireAuth";

type Props = { chat: ReturnType<typeof useSupportChat> };

/** The passenger's side of the support chat: the live thread, a horizontal rail
 * of common questions, and the text/voice composer. Reading the bundled answers
 * needs no account; anything that reaches the operations desk is signed-in only,
 * exactly like booking. */
export function SupportAskPanel({ chat }: Props) {
  const { t } = useTranslation();

  const sendText = requireAuth(() => chat.send(chat.draft));
  const sendVoice = requireAuth((uri: string, durationSeconds: number) =>
    chat.sendVoice(uri, durationSeconds),
  );

  return (
    <View className="flex-1">
      <View className="px-4">
        <Text className="text-2xl font-bold text-text">{t("support.chatTitle")}</Text>
        <Text className="text-base text-secText mt-1 mb-2 leading-5">{t("support.chatIntro")}</Text>
      </View>

      <SupportThread
        messages={chat.messages}
        extra={chat.localFaqs}
        greeting={t("support.greeting")}
        loading={chat.loading}
        viewer="user"
        otherLastReadAt={chat.otherLastReadAt}
        otherLastDeliveredAt={chat.otherLastDeliveredAt}
        hasOlder={chat.hasOlder}
        loadingOlder={chat.loadingOlder}
        onLoadOlder={chat.loadOlder}
      />

      <KeyboardStickyView>
        <View className="pt-2 border-t border-border bg-mainBack">
          <Text className="text-2xs font-semibold text-muted mb-1.5 px-4">
            {t("support.faq")}
          </Text>
          <SupportFaqList items={chat.faqs} onReveal={chat.revealFaq} />
        </View>

        <ChatComposer
          value={chat.draft}
          onChangeText={chat.setDraft}
          onSend={sendText}
          onSendVoice={sendVoice}
          sending={chat.sending}
          stagedImages={chat.stagedImages}
          onPickImages={() => requireAuth(chat.pickImages)()}
          onRemoveImage={chat.removeImage}
          uploadingImages={chat.uploadingImages}
        />
      </KeyboardStickyView>
    </View>
  );
}
