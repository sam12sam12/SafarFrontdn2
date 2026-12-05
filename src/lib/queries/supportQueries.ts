import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

import { showToast } from "@/components/ui/Toast";
import { useSessionStore } from "@/Stores/useSessionStore";

import {
  getSupportConversation,
  getSupportConversations,
  markSupportConversationDelivered,
  markSupportConversationRead,
  sendSupportMessage,
  startSupportConversation,
  type SupportMessageInput,
} from "../api/supportApi";
import type { SupportConversation, SupportMessage } from "../api/types";
import { QUERY_KEYS } from "./queryKeys";

export type { SupportMessageInput };

/** Client-side optimistic rows carry this prefix; the thread renders them as
 * `pending` until the server round-trip replaces the whole page. */
export const PENDING_MESSAGE_PREFIX = "pending-";

function sorted(threads: SupportConversation[]) {
  return [...threads].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

function withOptimisticMessage(
  conversation: SupportConversation,
  message: SupportMessage,
): SupportConversation {
  return {
    ...conversation,
    messages: [...conversation.messages, message],
    updatedAt: message.at,
    lastMessage: {
      kind: message.kind ?? "text",
      preview: message.text || (message.audioUrl ? "Voice message" : "Photo"),
      sender: message.sender,
      deleted: false,
      at: message.at,
    },
  };
}

/** Support threads. The passenger gets their own; the owner (the desk) gets
 * every thread, newest activity first. Polled because this backend has no
 * WebSocket/Redis layer — the same 5s cadence Bazar56 falls back to, with the
 * read/delivered watermarks carried in every response. */
export function useSupportConversationsQuery({ live = true }: { live?: boolean } = {}) {
  return useQuery({
    queryKey: QUERY_KEYS.support.list(),
    queryFn: async () => sorted(await getSupportConversations()),
    refetchInterval: live ? 5_000 : false,
    refetchOnWindowFocus: true,
  });
}

/** A single thread's newest page (50 messages, oldest first). Older pages are
 * fetched with `before` when the user scrolls up. */
export function useSupportConversationQuery(
  conversationId?: string,
  options: { limit?: number; live?: boolean } = {},
) {
  return useQuery({
    queryKey: QUERY_KEYS.support.detail(conversationId ?? "new"),
    queryFn: () =>
      getSupportConversation(conversationId as string, { limit: options.limit }),
    enabled: Boolean(conversationId),
    refetchInterval: conversationId && options.live !== false ? 5_000 : false,
    refetchOnWindowFocus: true,
  });
}

/** Opens a new thread from the passenger's first question. Resolves to the
 * created thread so the screen can switch to it and keep the composer flowing. */
export function useStartSupportConversationMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (topic: string) => startSupportConversation(topic),
    onSuccess: (conversation) => {
      if (conversation) {
        queryClient.setQueryData(QUERY_KEYS.support.detail(conversation.id), conversation);
      }
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.support.list() });
    },
  });
}

/** Sends a follow-up — text, photos with an optional caption, a voice note, or
 * both. The backend decides the sender from the account. The optimistic row is
 * appended to the cached thread immediately; the server's response (with real
 * ids, statuses and watermarks) replaces it, and a rejection rolls the cache
 * back instead of leaving a ghost bubble. */
export function useSendSupportMessageMutation(conversationId: string) {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: (input: SupportMessageInput) => sendSupportMessage(conversationId, input),
    onMutate: async (input) => {
      const key = QUERY_KEYS.support.detail(conversationId);
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<SupportConversation>(key);

      if (previous) {
        // Mirror the backend's sender decision for this portal.
        const role: string = useSessionStore.getState().role;
        const sender: SupportMessage["sender"] =
          role === "owner" || role === "admin" ? "assistant" : "user";
        const images = input.images ?? [];
        const optimistic: SupportMessage = {
          id: `${PENDING_MESSAGE_PREFIX}${Date.now()}`,
          sender,
          kind: input.audioUrl ? "voice" : images.length > 0 ? "image" : "text",
          text: input.text?.trim() ?? "",
          images,
          audioUrl: input.audioUrl ?? null,
          audioDurationSeconds: input.audioDurationSeconds ?? null,
          at: new Date().toISOString(),
          editedAt: null,
          deletedAt: null,
        };
        queryClient.setQueryData(key, withOptimisticMessage(previous, optimistic));
      }

      return { previous };
    },
    onError: (_error, _input, context) => {
      if (context?.previous) {
        queryClient.setQueryData(
          QUERY_KEYS.support.detail(conversationId),
          context.previous,
        );
      }
      showToast("error", t("support.messageFailedTitle"), t("support.messageFailedBody"));
    },
    onSuccess: (conversation) => {
      if (conversation) {
        queryClient.setQueryData(QUERY_KEYS.support.detail(conversationId), conversation);
      }
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.support.list() });
    },
  });
}

/** Clears the viewer's unread badge for a thread they just opened, and moves
 * both their read and delivered watermarks. */
export function useMarkSupportReadMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (conversationId: string) => markSupportConversationRead(conversationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.support.list() });
    },
  });
}

/** Delivery-only receipt, fired when a thread is fetched but not yet opened. */
export function useMarkSupportDeliveredMutation() {
  return useMutation({
    mutationFn: (conversationId: string) => markSupportConversationDelivered(conversationId),
  });
}
