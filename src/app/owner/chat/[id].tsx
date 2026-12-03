import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { KeyboardStickyView } from "react-native-keyboard-controller";

import { ChatComposer } from "@/components/support/ChatComposer";
import { SupportThread } from "@/components/support/SupportThread";
import { AppHeader } from "@/components/ui/AppHeader";
import { Screen } from "@/components/ui/Screen";
import { useVoiceUpload } from "@/hooks/useVoiceUpload";
import {
  useMarkSupportReadMutation,
  useSendSupportMessageMutation,
  useSupportConversationQuery,
} from "@/lib/queries/supportQueries";

/** One passenger thread, from the operations desk's side. Anything sent here is
 * written back with `sender: 'assistant'`, which is what the passenger's chat
 * renders as a support-agent reply. */
export default function OwnerChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t } = useTranslation();
  const [draft, setDraft] = useState("");

  const conversationQuery = useSupportConversationQuery(id);
  const sendMessage = useSendSupportMessageMutation(id ?? "");
  const markRead = useMarkSupportReadMutation();
  const { upload: uploadVoice } = useVoiceUpload();

  // Opening the thread is what clears the inbox badge — once per thread.
  const markedRef = useRef<string | null>(null);
  useEffect(() => {
    if (!id || markedRef.current === id) return;
    markedRef.current = id;
    markRead.mutate(id);
    // markRead is a stable mutation object from react-query.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const conversation = conversationQuery.data;
  const messages = conversation?.messages ?? [];

  function send() {
    const text = draft.trim();
    if (!text || sendMessage.isPending) return;
    setDraft("");
    sendMessage.mutate({ text });
  }

  async function sendVoice(uri: string, durationSeconds: number) {
    const audioUrl = await uploadVoice(uri);
    if (!audioUrl) return;
    await sendMessage.mutateAsync({ audioUrl, audioDurationSeconds: durationSeconds });
  }

  return (
    <Screen scroll={false} topInset={false}>
      <AppHeader
        title={conversation?.passengerName ?? t("owner.chat.passenger")}
        subtitle={conversation?.topic}
        onBack={() => router.back()}
      />

      <View className="px-4 pb-2">
        <Text className="text-2xs text-muted">{t("owner.chat.replyingAsDesk")}</Text>
      </View>

      <SupportThread messages={messages} loading={conversationQuery.isLoading} />

      <KeyboardStickyView>
        <ChatComposer
          value={draft}
          onChangeText={setDraft}
          onSend={send}
          onSendVoice={sendVoice}
          sending={sendMessage.isPending}
        />
      </KeyboardStickyView>
    </Screen>
  );
}
