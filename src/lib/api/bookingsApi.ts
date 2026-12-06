import { deleteData, getData, patchData, postData } from "./client";
import type { Booking, PaymentMethod } from "./types";

export async function getBookings(scope: "passenger" | "owner"): Promise<Booking[]> {
  return getData<Booking[]>("/bookings", { scope });
}

export async function getBooking(bookingId: string): Promise<Booking> {
  return getData<Booking>(`/bookings/${bookingId}`);
}

export type BookingPassengerInput = {
  seatId: string;
  name: string;
  phone: string;
};

export type CreateBookingInput = {
  tripId: string;
  seats: string[];
  name: string;
  phone: string;
  /** Cash only until a payment gateway is live. */
  payment: PaymentMethod;
  /** Optional per-seat identity; when supplied it must cover every seat. */
  passengers?: BookingPassengerInput[];
  luggage?: string;
  note?: string;
};

export async function createBooking(input: CreateBookingInput): Promise<Booking> {
  return postData<Booking>("/bookings/checkout", input);
}

export type AddWalkInInput = {
  tripId: string;
  seatId: string;
  name: string;
  phone: string;
  /** mahalla / counter where the walk-in boards */
  pickup?: string;
  luggage?: string;
  note?: string;
  /** cash collected at the gate now, vs. still owed */
  paid: boolean;
};

export async function addWalkInBooking(input: AddWalkInInput): Promise<Booking> {
  return postData<Booking>("/bookings/walk-in", input);
}

export type UpdateBookingInput = {
  bookingId: string;
  name: string;
  phone: string;
  pickup?: string;
  luggage?: string;
  note?: string;
  /** Seats the passenger holds after the edit — omitted to leave them alone. */
  seats?: string[];
  paid?: boolean;
};

export async function updateBooking({ bookingId, ...input }: UpdateBookingInput): Promise<Booking> {
  return patchData<Booking>(`/bookings/${bookingId}`, input);
}

export type EditBookingRequestInput = {
  bookingId: string;
  name?: string;
  phone?: string;
  note?: string;
  /** The seats the request should ask for after the edit. */
  seats?: string[];
};

/** The passenger's own correction, allowed only while the request is still
 * pending. Money is never touched here — the desk collects at boarding. */
export async function editBookingRequest({
  bookingId,
  ...input
}: EditBookingRequestInput): Promise<Booking> {
  return patchData<Booking>(`/bookings/${bookingId}/request`, input);
}

export async function acceptBooking(bookingId: string): Promise<Booking> {
  return patchData<Booking>(`/bookings/${bookingId}/accept`);
}

export async function declineBooking(bookingId: string): Promise<Booking> {
  return patchData<Booking>(`/bookings/${bookingId}/decline`);
}

export async function cancelBooking(bookingId: string): Promise<Booking> {
  return patchData<Booking>(`/bookings/${bookingId}/cancel`);
}

export type RateBookingInput = { bookingId: string; rating: number; review?: string };

export async function rateBooking({ bookingId, rating, review }: RateBookingInput): Promise<Booking> {
  return postData<Booking>(`/bookings/${bookingId}/rating`, {
    rating,
    ...(review && review.trim() ? { review: review.trim() } : {}),
  });
}

export async function removeBooking(bookingId: string): Promise<{ id: string }> {
  return deleteData<{ id: string }>(`/bookings/${bookingId}`);
}
