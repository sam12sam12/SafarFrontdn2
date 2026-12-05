import AsyncStorage from "@react-native-async-storage/async-storage";

import type { Booking, Trip } from "@/lib/api/types";

export type TicketSnapshot = {
  booking: Booking;
  trip: Trip;
  savedAt: string;
};

const key = (bookingId: string) => `safar.ticket.${bookingId}`;

export async function saveTicketSnapshot(bookingId: string, snapshot: TicketSnapshot) {
  try {
    await AsyncStorage.setItem(key(bookingId), JSON.stringify(snapshot));
  } catch {
    // A full or locked store must never block the ticket itself.
  }
}

export async function readTicketSnapshot(bookingId: string): Promise<TicketSnapshot | null> {
  try {
    const raw = await AsyncStorage.getItem(key(bookingId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as TicketSnapshot;
    return parsed?.booking && parsed?.trip ? parsed : null;
  } catch {
    return null;
  }
}
