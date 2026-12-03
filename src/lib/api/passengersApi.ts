import { deleteData, getData, patchData, postData } from "./client";
import type {
  AppNotification,
  PaymentMethod,
  SavedPassenger,
  SavedPassengerRelation,
} from "./types";

// ── Saved passengers ──
export async function getSavedPassengers(): Promise<SavedPassenger[]> {
  return getData<SavedPassenger[]>("/saved-passengers");
}

export type AddSavedPassengerInput = {
  name: string;
  phone: string;
  relation: SavedPassengerRelation;
};

export async function addSavedPassenger(
  input: AddSavedPassengerInput,
): Promise<SavedPassenger> {
  return postData<SavedPassenger>("/saved-passengers", input);
}

export async function removeSavedPassenger(passengerId: string): Promise<{ id: string }> {
  return deleteData<{ id: string }>(`/saved-passengers/${passengerId}`);
}

// ── Preferences ──
export async function getDefaultPaymentMethod(): Promise<PaymentMethod> {
  return getData<PaymentMethod>("/preferences");
}

export async function setDefaultPaymentMethod(method: PaymentMethod): Promise<PaymentMethod> {
  return patchData<PaymentMethod>("/preferences", { defaultPaymentMethod: method });
}

// ── Notifications ──
export async function getNotifications(): Promise<AppNotification[]> {
  return getData<AppNotification[]>("/notifications");
}

export async function markAllNotificationsRead(): Promise<{ updated: number }> {
  return patchData<{ updated: number }>("/notifications/read-all");
}

export async function markNotificationRead(id: string): Promise<AppNotification> {
  return patchData<AppNotification>(`/notifications/${id}/read`);
}
