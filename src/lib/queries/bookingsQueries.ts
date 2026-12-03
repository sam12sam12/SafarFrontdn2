import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getData, patchData, postData } from "@/lib/api/client";
import type { Booking, PaymentMethod } from "@/lib/api/types";
import { queryKeys } from "./queryKeys";

export function useBookings(scope: "passenger" | "owner") {
  return useQuery({
    queryKey: queryKeys.bookings.list(scope),
    queryFn: () => getData<Booking[]>("/bookings", { scope }),
    placeholderData: (previous) => previous,
  });
}

export function useBooking(bookingId?: string) {
  return useQuery({
    queryKey: queryKeys.bookings.detail(bookingId ?? "none"),
    queryFn: () => getData<Booking>(`/bookings/${bookingId}`),
    enabled: Boolean(bookingId),
  });
}

export type CreateBookingInput = {
  tripId: string;
  seats: string[];
  name: string;
  phone: string;
  payment: PaymentMethod;
  luggage?: string;
  note?: string;
};

export function useCreateBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateBookingInput) =>
      postData<Booking>("/bookings/checkout", input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.trips.all });
    },
  });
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

/** Owner adds a walk-in passenger straight onto a seat: it lands as a
 * confirmed, cash booking, and the seat map fills immediately. */
export function useAddWalkIn() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: AddWalkInInput) =>
      postData<Booking>("/bookings/walk-in", input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.trips.all });
    },
  });
}

type UpdateBookingInput = {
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

/** Owner correction on a live booking: a misspelt name, a wrong phone, or a
 * passenger moving to another seat. Fares are re-derived server-side. */
export function useUpdateBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ bookingId, ...input }: UpdateBookingInput) =>
      patchData<Booking>(`/bookings/${bookingId}`, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.trips.all });
    },
  });
}

export function useAcceptBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookingId: string) =>
      patchData<Booking>(`/bookings/${bookingId}/accept`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
    },
  });
}

export function useDeclineBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookingId: string) =>
      patchData<Booking>(`/bookings/${bookingId}/decline`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.trips.all });
    },
  });
}

/** Passenger-initiated cancellation: the seat goes back on sale immediately,
 * and a paid booking keeps its payment status (its refund state). */
export function useCancelBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookingId: string) =>
      patchData<Booking>(`/bookings/${bookingId}/cancel`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.trips.all });
    },
  });
}

export type RateBookingInput = { bookingId: string; rating: number; review?: string };

/** Saves the passenger's post-trip rating; the server also files it on the
 * driver's review list, so the profile shows it immediately. */
export function useRateBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ bookingId, rating, review }: RateBookingInput) =>
      postData<Booking>(`/bookings/${bookingId}/rating`, {
        rating,
        ...(review && review.trim() ? { review: review.trim() } : {}),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.drivers.all });
    },
  });
}
