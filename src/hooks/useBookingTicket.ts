import { useEffect, useState } from "react";

import { useBookingQuery } from "@/lib/queries/bookingsQueries";
import { useTripQuery } from "@/lib/queries/tripsQueries";
import {
  readTicketSnapshot,
  saveTicketSnapshot,
  type TicketSnapshot,
} from "@/lib/ticketCache";

/** Booking + trip for the ticket screen. The last successful pair is cached so
 * a passenger can show the QR at a terminal with no signal. */
export function useBookingTicket(bookingId: string) {
  const bookingQuery = useBookingQuery(bookingId);
  const tripQuery = useTripQuery(bookingQuery.data?.tripId);
  const [snapshot, setSnapshot] = useState<TicketSnapshot | null>(null);
  const [cacheLoaded, setCacheLoaded] = useState(false);

  useEffect(() => {
    let alive = true;
    readTicketSnapshot(bookingId).then((cached) => {
      if (alive) {
        setSnapshot(cached);
        setCacheLoaded(true);
      }
    });
    return () => {
      alive = false;
    };
  }, [bookingId]);

  useEffect(() => {
    if (!bookingQuery.data || !tripQuery.data) return;
    const next: TicketSnapshot = {
      booking: bookingQuery.data,
      trip: tripQuery.data,
      savedAt: new Date().toISOString(),
    };
    void saveTicketSnapshot(bookingId, next);
  }, [bookingId, bookingQuery.data, tripQuery.data]);

  const booking = bookingQuery.data ?? snapshot?.booking;
  const trip = tripQuery.data ?? snapshot?.trip;
  const fromCache =
    !bookingQuery.data &&
    !tripQuery.data &&
    Boolean(snapshot) &&
    (bookingQuery.isError || tripQuery.isError || !bookingQuery.isLoading);

  return {
    booking,
    trip,
    bookingQuery,
    tripQuery,
    fromCache,
    loading:
      !fromCache &&
      (bookingQuery.isLoading || (Boolean(bookingQuery.data) && tripQuery.isLoading)),
    failed: cacheLoaded && !booking && (bookingQuery.isError || bookingQuery.isFetched),
  };
}
