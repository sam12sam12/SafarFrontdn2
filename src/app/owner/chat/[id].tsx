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
  // Local uris only — uploaded when the message is sent, like Bazar56.
  const [stagedImages, setStagedImages] = useState<string[]>([]);
  const [uploadingStaged, setUploadingStaged] = useState(false);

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
  const { pickImages: pickLocalImages, uploadMany } = useImageUpload();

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

  const sending = sendMessage.isPending || uploadingStaged;

  async function send() {
    const text = draft.trim();
    if ((!text && stagedImages.length === 0) || sending) return;

    const images = stagedImages;
    setDraft("");
    setStagedImages([]);

    let publicImages: string[] | undefined;
    if (images.length > 0) {
      setUploadingStaged(true);
      publicImages = await uploadMany(images);
      setUploadingStaged(false);
      if (!publicImages) {
        // Keep the message when the upload fails (the toast is already shown).
        setDraft((current) => current || text);
        setStagedImages(images);
        return;
      }
    }

    sendMessage.mutate({
      text: text || undefined,
      images: publicImages && publicImages.length > 0 ? publicImages : undefined,
    });
  }

  async function sendVoice(uri: string, durationSeconds: number) {
    const audioUrl = await uploadVoice(uri);
    if (!audioUrl) return;
    await sendMessage.mutateAsync({ audioUrl, audioDurationSeconds: durationSeconds });
  }

  async function pickImages() {
    const remaining = MAX_PHOTOS - stagedImages.length;
    if (remaining <= 0) return;
    const uris = await pickLocalImages(remaining);
    if (uris.length > 0) {
      setStagedImages((current) => [...current, ...uris].slice(0, MAX_PHOTOS));
    }
  }

  return (
    <Screen scroll={false}>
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
          sending={sending}
          stagedImages={stagedImages}
          onPickImages={pickImages}
          onRemoveImage={(uri) =>
            setStagedImages((current) => current.filter((item) => item !== uri))
          }
        />
      </KeyboardStickyView>
    </Screen>
  );
}
