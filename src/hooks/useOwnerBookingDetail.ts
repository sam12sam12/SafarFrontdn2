import { useTranslation } from "react-i18next";

import { showToast } from "@/components/ui/Toast";
import {
  useAcceptBookingMutation,
  useBookingQuery,
  useBookingsQuery,
  useDeclineBookingMutation,
} from "@/lib/queries/bookingsQueries";
import { useDriversQuery } from "@/lib/queries/driversQueries";
import { useSeatMapQuery, useTripsQuery } from "@/lib/queries/tripsQueries";
import { formatRelativeDateTime } from "@/lib/dates";

/** One booking request, plus the departure it belongs to and everyone else
 * asking for a seat on the same car. */
export function useOwnerBookingDetail(id: string) {
  const { t, i18n } = useTranslation();

  const bookingQuery = useBookingQuery(id);
  const { data: booking } = bookingQuery;
  const { data: trips } = useTripsQuery();
  const { data: drivers } = useDriversQuery();
  const { data: ownerBookings } = useBookingsQuery("owner");
  const { data: seats } = useSeatMapQuery(booking?.tripId);
  const accept = useAcceptBookingMutation();
  const decline = useDeclineBookingMutation();

  const trip = trips?.find((entry) => entry.id === booking?.tripId);
  const driver = drivers?.find((entry) => entry.id === trip?.driverId) ?? trip?.driver;
  const paid = booking?.paymentStatus === "paid" || Boolean(booking?.paymentCollectedAt);
  const createdLabel = booking ? formatRelativeDateTime(booking.createdAt, i18n.language) : "";

  const tripSeats = seats ?? [];
  const bookedCount = tripSeats.filter((seat) => seat.status !== "available").length;

  // Every booking for this departure — pending requests included, even past
  // the four seats that are actually on sale.
  const tripBookings = (ownerBookings ?? [])
    .filter((entry) => entry.tripId === booking?.tripId)
    .sort((a, b) => {
      const pending = Number(b.status === "new") - Number(a.status === "new");
      return pending || (a.seats[0] ?? "").localeCompare(b.seats[0] ?? "");
    });
  const pendingOnTrip = tripBookings.filter((entry) => entry.status === "new").length;

  const detailRows = booking
    ? [
        ...(booking.pickup ? [{ label: t("owner.pickup"), value: booking.pickup }] : []),
        ...(booking.luggage ? [{ label: t("owner.luggage"), value: booking.luggage }] : []),
        ...(booking.note ? [{ label: t("owner.noteOptional"), value: booking.note }] : []),
      ]
    : [];

  const acceptBooking = async (entry: (typeof tripBookings)[number]) => {
    try {
      await accept.mutateAsync(entry.id);
      showToast(
        "success",
        t("owner.bookingAccepted"),
        t("owner.bookingAcceptedSub", { code: entry.code, name: entry.passengerName }),
      );
    } catch {
      showToast("error", t("owner.couldNotAccept"), t("owner.tryAgain"));
    }
  };

  const declineBooking = async (entry: (typeof tripBookings)[number]) => {
    try {
      await decline.mutateAsync(entry.id);
      showToast(
        "warning",
        t("owner.bookingDeclined"),
        t("owner.bookingDeclinedSub", { code: entry.code, name: entry.passengerName }),
      );
    } catch {
      showToast("error", t("owner.couldNotDecline"), t("owner.tryAgain"));
    }
  };

  return {
    t,
    booking,
    bookingQuery,
    trip,
    driver,
    paid,
    createdLabel,
    tripSeats,
    bookedCount,
    tripBookings,
    pendingOnTrip,
    detailRows,
    busy: accept.isPending || decline.isPending,
    acceptBooking,
    declineBooking,
  };
}
