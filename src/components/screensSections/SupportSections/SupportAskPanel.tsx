import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import { KeyboardStickyView } from "react-native-keyboard-controller";

import { SupportFaqList } from "@/components/screensSections/SupportSections/SupportFaqList";
import { ChatComposer } from "@/components/support/ChatComposer";
import { SupportThread } from "@/components/support/SupportThread";
import type { useSupportChat } from "@/hooks/useSupportChat";

type Props = { chat: ReturnType<typeof useSupportChat> };

/** The passenger's side of the support chat: the bundled FAQ answers, the live
 * thread with the operations desk, and the text/voice composer. */
export function SupportAskPanel({ chat }: Props) {
  const { t } = useTranslation();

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
        pending={chat.pending}
        loading={chat.loading}
      />

      <KeyboardStickyView>
        <View className="pt-2 border-t border-border bg-mainBack">
          <Text className="text-2xs font-semibold text-muted mb-2 px-4">
            {t("support.faqHint")}
          </Text>
          <View className="max-h-56">
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerClassName="pb-2"
            >
              <SupportFaqList items={chat.faqs} onReveal={chat.revealFaq} />
            </ScrollView>
          </View>
        </View>
        <ChatComposer
          value={chat.draft}
          onChangeText={chat.setDraft}
          onSend={() => chat.send(chat.draft)}
          onSendVoice={chat.sendVoice}
          sending={chat.sending}
        />
      </KeyboardStickyView>
    </View>
  );
}
