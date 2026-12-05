import { getData, patchData, postData } from "./client";
import type { SupportConversation } from "./types";

export type SupportMessageInput = {
  text?: string;
  audioUrl?: string;
  audioDurationSeconds?: number;
  /** Up to four photo URLs from the shared presign upload flow. */
  images?: string[];
};

export type SupportHistoryParams = {
  /** Page size, newest page first. Defaults to 50 server-side. */
  limit?: number;
  /** ISO cursor: return messages strictly older than this instant. */
  before?: string;
};

export async function getSupportConversations(): Promise<SupportConversation[]> {
  return getData<SupportConversation[]>("/support");
}

export async function getSupportConversation(
  conversationId: string,
  params: SupportHistoryParams = {},
): Promise<SupportConversation> {
  return getData<SupportConversation>(`/support/${conversationId}`, {
    limit: params.limit,
    before: params.before,
  });
}

export async function startSupportConversation(topic: string): Promise<SupportConversation> {
  return postData<SupportConversation>("/support", { topic });
}

export async function sendSupportMessage(
  conversationId: string,
  input: SupportMessageInput,
): Promise<SupportConversation> {
  return postData<SupportConversation>(`/support/${conversationId}/messages`, input);
}

export async function markSupportConversationRead(
  conversationId: string,
): Promise<{ readAt: string }> {
  return patchData<{ readAt: string }>(`/support/${conversationId}/read`);
}

export async function markSupportConversationDelivered(
  conversationId: string,
): Promise<{ deliveredAt: string }> {
  return patchData<{ deliveredAt: string }>(`/support/${conversationId}/delivered`);
}
