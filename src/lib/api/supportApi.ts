import { getData, patchData, postData } from "./client";
import type { SupportConversation } from "./types";

export type SupportMessageInput = {
  text?: string;
  audioUrl?: string;
  audioDurationSeconds?: number;
};

export async function getSupportConversations(): Promise<SupportConversation[]> {
  return getData<SupportConversation[]>("/support");
}

export async function getSupportConversation(conversationId: string): Promise<SupportConversation> {
  return getData<SupportConversation>(`/support/${conversationId}`);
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
