import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import type { FaqItem } from "@/components/screensSections/SupportSections/SupportFaqList";
import { useImageUpload } from "@/hooks/useImageUpload";
import { useSupportHistory } from "@/hooks/useSupportHistory";
import { useVoiceUpload } from "@/hooks/useVoiceUpload";
import { sendSupportMessage } from "@/lib/api/supportApi";
import type { SupportMessage } from "@/lib/api/types";
import { QUERY_KEYS } from "@/lib/queries/queryKeys";
import {
  useMarkSupportReadMutation,
  useSendSupportMessageMutation,
  useStartSupportConversationMutation,
  useSupportConversationQuery,
  type SupportMessageInput,
} from "@/lib/queries/supportQueries";

const FAQ_IDS = ["q1", "q2", "q3", "q4"] as const;
const MAX_PHOTOS = 4;

/** All of the passenger chat's state and side effects — the screen only
 * composes. A FAQ answer is appended locally (no request); anything typed,
 * picked or recorded is sent to the operations desk. Photos are uploaded to
 * storage first, then sent as one multi-image message with an optional caption. */
export function useSupportChat() {
  const { t } = useTranslation();

  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  /** Local uris only — uploaded at send time, never on pick. */
  const [stagedImages, setStagedImages] = useState<string[]>([]);
  const [uploadingStaged, setUploadingStaged] = useState(false);
  /** FAQ answers opened in this session — local bubbles, never a request. */
  const [localFaqs, setLocalFaqs] = useState<SupportMessage[]>([]);
  const markedRef = useRef<string | null>(null);
  const queryClient = useQueryClient();

  const activeQuery = useSupportConversationQuery(activeId ?? undefined);
  const history = useSupportHistory(
    activeId ?? undefined,
    activeQuery.data?.messages ?? [],
    activeQuery.data?.hasMoreMessages,
  );
  const conversation = activeQuery.data;

  const startConversation = useStartSupportConversationMutation();
  const sendMessage = useSendSupportMessageMutation(activeId ?? "");
  const markRead = useMarkSupportReadMutation();
  const { upload: uploadVoice } = useVoiceUpload();
  const { pickImages: pickLocalImages, uploadMany } = useImageUpload();

  // Opening a thread clears the viewer's unread badge and moves the read +
  // delivered watermarks, once per thread.
  useEffect(() => {
    if (!activeId || markedRef.current === activeId) return;
    markedRef.current = activeId;
    markRead.mutate(activeId);
  }, [activeId, markRead]);

  /** The start call only accepts a topic, so the first photos/voice of a new
   * thread are written into the id it returns and then cached for the thread. */
  async function sendIntoNewThread(id: string, payload: SupportMessageInput) {
    try {
      const conversation = await sendSupportMessage(id, payload);
      queryClient.setQueryData(QUERY_KEYS.support.detail(id), conversation);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.support.list() });
    } catch {
      // The optimistic layer is not involved here; surface it the same way a
      // failed send is surfaced from the mutation hook.
    }
  }

  const faqs: FaqItem[] = useMemo(
    () =>
      FAQ_IDS.map((id) => ({
        id,
        question: t(`support.${id}`),
        answer: t(`support.faqAnswers.${id}`),
      })),
    [t],
  );

  const sending = startConversation.isPending || sendMessage.isPending || uploadingStaged;

  function revealFaq(item: FaqItem) {
    setLocalFaqs((prev) => [
      ...prev,
      { id: `faq-q-${item.id}-${prev.length}`, sender: "user", text: item.question, at: "" },
      { id: `faq-a-${item.id}-${prev.length}`, sender: "assistant", text: item.answer, at: "" },
    ]);
  }

  /** Photos are staged as local uris and only uploaded here, as part of
   * sending — the same flow as Bazar56, so removing a photo costs nothing and
   * the tray never waits on the network. */
  async function send(text = draft, images = stagedImages) {
    const value = text.trim();
    if ((!value && images.length === 0) || sending) return;

    setDraft("");
    setStagedImages([]);

    let publicImages: string[] | undefined;
    if (images.length > 0) {
      setUploadingStaged(true);
      publicImages = await uploadMany(images);
      setUploadingStaged(false);
      if (!publicImages) {
        // Nothing left the device — hand the draft back so the message is not
        // lost (the failure toast is already shown by the upload hook).
        setDraft((current) => current || value);
        setStagedImages((current) => [...images, ...current].slice(0, MAX_PHOTOS));
        return;
      }
    }

    if (activeId) {
      sendMessage.mutate({
        text: value || undefined,
        images: publicImages && publicImages.length > 0 ? publicImages : undefined,
      });
      return;
    }

    // The opener becomes the thread topic. When photos came with it, the start
    // call writes the caption, and the photos follow in a second message into
    // the new id.
    startConversation.mutate(value || t("support.photoMessagePreview"), {
      onSuccess: (created) => {
        if (!created) return;
        setActiveId(created.id);
        if (publicImages && publicImages.length > 0)
          void sendIntoNewThread(created.id, { images: publicImages });
      },
    });
  }

  async function sendVoice(uri: string, durationSeconds: number) {
    const audioUrl = await uploadVoice(uri);
    if (!audioUrl) return;
    const payload: SupportMessageInput = { audioUrl, audioDurationSeconds: durationSeconds };

    if (activeId) {
      await sendMessage.mutateAsync(payload);
      return;
    }

    // Register the audio as the first thing this thread carries, then write it
    // into the new id.
    startConversation.mutate(t("support.voiceMessage"), {
      onSuccess: (created) => {
        if (!created) return;
        setActiveId(created.id);
        void sendIntoNewThread(created.id, payload);
      },
    });
  }

  async function pickImages() {
    const remaining = MAX_PHOTOS - stagedImages.length;
    if (remaining <= 0) return;
    const uris = await pickLocalImages(remaining);
    if (uris.length > 0) {
      setStagedImages((current) => [...current, ...uris].slice(0, MAX_PHOTOS));
    }
  }

  function removeImage(uri: string) {
    setStagedImages((current) => current.filter((item) => item !== uri));
  }

  function resetThread() {
    setActiveId(null);
    setDraft("");
    setStagedImages([]);
    setLocalFaqs([]);
  }

  function openConversation(id: string) {
    resetThread();
    setActiveId(id);
  }

  return {
    faqs,
    draft,
    setDraft,
    stagedImages,
    pickImages,
    removeImage,
    localFaqs,
    messages: history.messages,
    loading: activeQuery.isLoading,
    sending,
    otherLastReadAt: conversation?.otherLastReadAt,
    otherLastDeliveredAt: conversation?.otherLastDeliveredAt,
    hasOlder: history.hasOlder && history.messages.length > 0,
    loadingOlder: history.loadingOlder,
    loadOlder: history.loadOlder,
    send,
    sendVoice,
    revealFaq,
    resetThread,
    openConversation,
  };
}
