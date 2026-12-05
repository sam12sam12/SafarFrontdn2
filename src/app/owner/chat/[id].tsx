import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { KeyboardStickyView } from "react-native-keyboard-controller";

import { ChatComposer } from "@/components/support/ChatComposer";
import { SupportThread } from "@/components/support/SupportThread";
import { AppHeader } from "@/components/ui/AppHeader";
import { Screen } from "@/components/ui/Screen";
import { useImageUpload } from "@/hooks/useImageUpload";
import { useSupportHistory } from "@/hooks/useSupportHistory";
import { useVoiceUpload } from "@/hooks/useVoiceUpload";
import {
  useMarkSupportDeliveredMutation,
  useMarkSupportReadMutation,
  useSendSupportMessageMutation,
  useSupportConversationQuery,
} from "@/lib/queries/supportQueries";

const MAX_PHOTOS = 4;

/** One passenger thread, from the operations desk's side. Anything sent here is
 * written back with `sender: 'assistant'`, which is what the passenger's chat
 * renders as a support-agent reply. Opening it moves the desk's read and
 * delivered watermarks, so the passenger's own bubbles show "seen". */
export default function OwnerChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t } = useTranslation();
  const [draft, setDraft] = useState("");
  const [stagedImages, setStagedImages] = useState<string[]>([]);

  const conversationQuery = useSupportConversationQuery(id);
  const conversation = conversationQuery.data;
  const history = useSupportHistory(
    id,
    conversation?.messages ?? [],
    conversation?.hasMoreMessages,
  );
  const sendMessage = useSendSupportMessageMutation(id ?? "");
  const markRead = useMarkSupportReadMutation();
  const markDelivered = useMarkSupportDeliveredMutation();
  const { upload: uploadVoice } = useVoiceUpload();
  const { pickAndUpload, isUploading: uploadingImages } = useImageUpload();

  // Fetching the thread is delivery; opening it is read. Both are once per id.
  const markedRef = useRef<string | null>(null);
  useEffect(() => {
    if (!id || markedRef.current === id) return;
    markedRef.current = id;
    markDelivered.mutate(id);
    markRead.mutate(id);
    // Both mutation objects are stable from react-query.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  function send() {
    const text = draft.trim();
    if ((!text && stagedImages.length === 0) || sendMessage.isPending) return;
    setDraft("");
    const images = stagedImages;
    setStagedImages([]);
    sendMessage.mutate({
      text: text || undefined,
      images: images.length > 0 ? images : undefined,
    });
  }

  async function sendVoice(uri: string, durationSeconds: number) {
    const audioUrl = await uploadVoice(uri);
    if (!audioUrl) return;
    await sendMessage.mutateAsync({ audioUrl, audioDurationSeconds: durationSeconds });
  }

  async function pickImages() {
    const remaining = MAX_PHOTOS - stagedImages.length;
    if (remaining <= 0 || uploadingImages) return;
    const urls = await pickAndUpload(remaining);
    if (urls.length > 0) {
      setStagedImages((current) => [...current, ...urls].slice(0, MAX_PHOTOS));
    }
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

      <SupportThread
        messages={history.messages}
        loading={conversationQuery.isLoading}
        viewer="assistant"
        otherLastReadAt={conversation?.otherLastReadAt}
        otherLastDeliveredAt={conversation?.otherLastDeliveredAt}
        hasOlder={history.hasOlder && history.messages.length > 0}
        loadingOlder={history.loadingOlder}
        onLoadOlder={history.loadOlder}
      />

      <KeyboardStickyView>
        <ChatComposer
          value={draft}
          onChangeText={setDraft}
          onSend={send}
          onSendVoice={sendVoice}
          sending={sendMessage.isPending}
          stagedImages={stagedImages}
          onPickImages={pickImages}
          onRemoveImage={(uri) =>
            setStagedImages((current) => current.filter((item) => item !== uri))
          }
          uploadingImages={uploadingImages}
        />
      </KeyboardStickyView>
    </Screen>
  );
}
