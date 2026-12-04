import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  getSupportConversation,
  getSupportConversations,
  markSupportConversationRead,
  sendSupportMessage,
  startSupportConversation,
  type SupportMessageInput,
} from "../api/supportApi";
import type { SupportConversation } from "../api/types";
import { QUERY_KEYS } from "./queryKeys";

export type { SupportMessageInput };

function sorted(threads: SupportConversation[]) {
  return [...threads].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

/** Support threads. The passenger gets their own; the owner (the desk) gets
 * every thread, newest activity first. Polled because the desk replies from a
 * different device with no socket in this app — 5s feels live and is cheap
 * against a local API.
 *
 * Set `live: false` for badge-only observers (the owner tab bar): they still
 * refetch on focus, but four of the five owner tabs no longer poll a screen
 * that is not open. */
export function useSupportConversationsQuery({ live = true }: { live?: boolean } = {}) {
  return useQuery({
    queryKey: QUERY_KEYS.support.list(),
    queryFn: async () => sorted(await getSupportConversations()),
    refetchInterval: live ? 5_000 : false,
    refetchOnWindowFocus: true,
  });
}

/** A single thread with its full message history. */
export function useSupportConversationQuery(conversationId?: string) {
  return useQuery({
    queryKey: QUERY_KEYS.support.detail(conversationId ?? "new"),
    queryFn: () => getSupportConversation(conversationId as string),
    enabled: Boolean(conversationId),
    refetchInterval: conversationId ? 5_000 : false,
    refetchOnWindowFocus: true,
  });
}

/** Opens a new thread from the passenger's first question. Resolves to the
 * created thread so the screen can switch to it and keep the composer flowing. */
export function useStartSupportConversationMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (topic: string) => startSupportConversation(topic),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.support.all });
    },
  });
}

/** Sends a follow-up — text, a voice note, or both. The backend decides the
 * sender from the account: a passenger writes as the passenger, the owner
 * writes as the desk. */
export function useSendSupportMessageMutation(conversationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: SupportMessageInput) => sendSupportMessage(conversationId, input),
    onSuccess: (conversation) => {
      if (conversation) {
        queryClient.setQueryData(QUERY_KEYS.support.detail(conversationId), conversation);
      }
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.support.list() });
    },
  });
}

/** Clears the desk's unread badge for a thread. */
export function useMarkSupportReadMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (conversationId: string) => markSupportConversationRead(conversationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.support.all });
    },
  });
}
