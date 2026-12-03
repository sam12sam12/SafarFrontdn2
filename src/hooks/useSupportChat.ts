import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import type { FaqItem } from "@/components/screensSections/SupportSections/SupportFaqList";
import { useVoiceUpload } from "@/hooks/useVoiceUpload";
import type { SupportMessage } from "@/lib/api/types";
import {
  useSendSupportMessageMutation,
  useStartSupportConversationMutation,
  useSupportConversationQuery,
} from "@/lib/queries/supportQueries";

const FAQ_IDS = ["q1", "q2", "q3", "q4"] as const;

/** All of the passenger chat's state and side effects — the screen only
 * composes. A FAQ answer is appended locally (no request); anything typed or
 * recorded is sent to the operations desk. */
export function useSupportChat() {
  const { t } = useTranslation();

  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  /** The just-sent message, shown optimistically until the thread refetches. */
  const [pending, setPending] = useState<string | null>(null);
  /** FAQ answers opened in this session — local bubbles, never a request. */
  const [localFaqs, setLocalFaqs] = useState<SupportMessage[]>([]);

  const activeQuery = useSupportConversationQuery(activeId ?? undefined);
  const startConversation = useStartSupportConversationMutation();
  const sendMessage = useSendSupportMessageMutation(activeId ?? "");
  const { upload: uploadVoice } = useVoiceUpload();

  const faqs: FaqItem[] = useMemo(
    () =>
      FAQ_IDS.map((id) => ({
        id,
        question: t(`support.${id}`),
        answer: t(`support.faqAnswers.${id}`),
      })),
    [t],
  );

  const messages = activeId ? activeQuery.data?.messages ?? [] : [];
  const sending = startConversation.isPending || sendMessage.isPending;

  function revealFaq(item: FaqItem) {
    setLocalFaqs((prev) => [
      ...prev,
      { id: `faq-q-${item.id}-${prev.length}`, sender: "user", text: item.question, at: "" },
      { id: `faq-a-${item.id}-${prev.length}`, sender: "assistant", text: item.answer, at: "" },
    ]);
  }

  function send(text: string) {
    const value = text.trim();
    if (!value || sending) return;
    setDraft("");
    setPending(value);

    if (activeId) {
      sendMessage.mutate({ text: value }, { onSettled: () => setPending(null) });
      return;
    }

    startConversation.mutate(value, {
      onSuccess: (conversation) => {
        if (conversation) setActiveId(conversation.id);
        setPending(null);
      },
      onError: () => setPending(null),
    });
  }

  async function sendVoice(uri: string, durationSeconds: number) {
    const audioUrl = await uploadVoice(uri);
    if (!audioUrl) return;

    if (activeId) {
      await sendMessage.mutateAsync({ audioUrl, audioDurationSeconds: durationSeconds });
      return;
    }

    const conversation = await startConversation.mutateAsync(t("support.voiceMessage"));
    if (!conversation) return;
    setActiveId(conversation.id);
    await sendMessage.mutateAsync({ audioUrl, audioDurationSeconds: durationSeconds });
  }

  function resetThread() {
    setActiveId(null);
    setDraft("");
    setPending(null);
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
    pending,
    localFaqs,
    messages,
    loading: activeQuery.isLoading,
    sending,
    send,
    sendVoice,
    revealFaq,
    resetThread,
    openConversation,
  };
}
