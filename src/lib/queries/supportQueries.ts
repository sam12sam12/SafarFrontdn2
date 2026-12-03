import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getData, postData } from "@/lib/api/client";
import type { SupportConversation } from "@/lib/api/types";
import { queryKeys } from "./queryKeys";

function sorted(threads: SupportConversation[]) {
  return [...threads].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

/** All of the signed-in passenger's support threads, newest first. */
export function useSupportConversations() {
  return useQuery({
    queryKey: queryKeys.support.list(),
    queryFn: async () => sorted(await getData<SupportConversation[]>("/support")),
  });
}

/** A single thread with its full message history. */
export function useSupportConversation(conversationId?: string) {
  return useQuery({
    queryKey: queryKeys.support.detail(conversationId ?? "new"),
    queryFn: () =>
      getData<SupportConversation>(`/support/${conversationId}`),
    enabled: Boolean(conversationId),
  });
}

/** Opens a new thread from the user's first question. Resolves to the created
 * thread so the screen can switch to it and keep the composer flowing. */
export function useStartSupportConversation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (topic: string) =>
      postData<SupportConversation>("/support", { topic }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.support.all });
    },
  });
}

/** Sends a follow-up message in an existing thread. */
export function useSendSupportMessage(conversationId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (text: string) =>
      postData<SupportConversation>(`/support/${conversationId}/messages`, {
        text,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.support.detail(conversationId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.support.list() });
    },
  });
}
