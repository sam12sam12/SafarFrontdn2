import { deleteData, getData, patchData, postData } from "./client";

export type NotificationPreferences = {
  booking: boolean;
  trip: boolean;
  chat: boolean;
  payout: boolean;
  system: boolean;
};

export async function getNotificationPreferences(): Promise<NotificationPreferences> {
  return getData<NotificationPreferences>("/notification-preferences");
}

export async function updateNotificationPreferences(
  patch: Partial<NotificationPreferences>,
): Promise<NotificationPreferences> {
  return patchData<NotificationPreferences>("/notification-preferences", patch);
}

export async function registerPushToken(input: {
  token: string;
  platform: "ios" | "android";
}): Promise<{ registered: boolean }> {
  return postData<{ registered: boolean }>("/push-tokens", input);
}

export async function unregisterPushToken(token: string): Promise<{ unregistered: boolean }> {
  return deleteData<{ unregistered: boolean }>(
    `/push-tokens?token=${encodeURIComponent(token)}`,
  );
}
