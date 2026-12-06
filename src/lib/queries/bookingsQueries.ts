import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  acceptBooking,
  addWalkInBooking,
  cancelBooking,
  createBooking,
  declineBooking,
  editBookingRequest,
  getBooking,
  getBookings,
  rateBooking,
  updateBooking,
  type AddWalkInInput,
  type BookingPassengerInput,
  type CreateBookingInput,
  type EditBookingRequestInput,
  type RateBookingInput,
  type UpdateBookingInput,
} from "../api/bookingsApi";
import { findCachedBooking } from "./cachedRows";
import { QUERY_KEYS } from "./queryKeys";

export type {
  AddWalkInInput,
  BookingPassengerInput,
  CreateBookingInput,
  EditBookingRequestInput,
  RateBookingInput,
  UpdateBookingInput,
};

/** `enabled: false` holds the request back entirely — a guest has no bookings,
 * and the API would otherwise answer with the seeded demo account's. */
export function useBookingsQuery(
  scope: "passenger" | "owner",
  { enabled = true }: { enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: QUERY_KEYS.bookings.list(scope),
    queryFn: () => getBookings(scope),
    placeholderData: (previous) => previous,
    enabled,
  });
}

export function useBookingQuery(bookingId?: string) {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: QUERY_KEYS.bookings.detail(bookingId ?? "none"),
    queryFn: () => getBooking(bookingId as string),
    enabled: Boolean(bookingId),
    // Seed from the bookings list so confirmation/detail screens keep the
    // known booking on screen through a slow or failed fetch.
    initialData: () => findCachedBooking(queryClient, bookingId),
    initialDataUpdatedAt: 0,
    gcTime: 30 * 60_000,
  });
}

/** Any booking write changes seats, totals and the trip's fill rate, so every
 * mutation below refreshes both domains together. */
function useBookingMutation<TInput, TResult>(
  mutationFn: (input: TInput) => Promise<TResult>,
  { affectsDrivers = false }: { affectsDrivers?: boolean } = {},
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.bookings.all });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.trips.all });
      if (affectsDrivers) {
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.drivers.all });
      }
    },
  });
}

export function useCreateBookingMutation() {
  return useBookingMutation((input: CreateBookingInput) => createBooking(input));
}

/** Owner adds a walk-in passenger straight onto a seat: it lands as a
 * confirmed, cash booking, and the seat map fills immediately. */
export function useAddWalkInMutation() {
  return useBookingMutation((input: AddWalkInInput) => addWalkInBooking(input));
}

/** Owner correction on a live booking: a misspelt name, a wrong phone, or a
 * passenger moving to another seat. Fares are re-derived server-side. */
export function useUpdateBookingMutation() {
  return useBookingMutation((input: UpdateBookingInput) => updateBooking(input));
}

export function useAcceptBookingMutation() {
  return useBookingMutation((bookingId: string) => acceptBooking(bookingId));
}

/** The passenger's own edit while the request is pending: seats, name, phone,
 * note. Rejects once the desk has accepted it. */
export function useEditBookingRequestMutation() {
  return useBookingMutation((input: EditBookingRequestInput) => editBookingRequest(input));
}

export function useDeclineBookingMutation() {
  return useBookingMutation((bookingId: string) => declineBooking(bookingId));
}

/** Passenger-initiated cancellation: the seat goes back on sale immediately,
 * and a paid booking keeps its payment status (its refund state). */
export function useCancelBookingMutation() {
  return useBookingMutation((bookingId: string) => cancelBooking(bookingId));
}

/** Saves the passenger's post-trip rating; the server also files it on the
 * driver's review list, so the profile shows it immediately. */
export function useRateBookingMutation() {
  return useBookingMutation(
    (input: RateBookingInput) => rateBooking(input),
    { affectsDrivers: true },
  );
}
