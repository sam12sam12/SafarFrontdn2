import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useRef } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import {
  type EditRequestFormValues,
  getEditRequestDefaults,
  useEditRequestSchema,
} from "@/Schemas/editRequestSchema";
import { showToast } from "@/components/ui/Toast";
import { useSeatSelection } from "@/hooks/useSeatSelection";
import { hasDeparted } from "@/lib/dates";
import {
  useBookingQuery,
  useEditBookingRequestMutation,
} from "@/lib/queries/bookingsQueries";
import { useSeatMapQuery, useTripQuery } from "@/lib/queries/tripsQueries";

const MAX_SEATS_PER_BOOKING = 4;

/**
 * Everything the edit-request screen needs: the pending booking, its seat map,
 * the form seeded from it, and the save call. The edit is only meaningful while
 * the booking is still `new` and the car has not left — `canEdit` says so, and
 * the server refuses anything else.
 */
export function useEditBookingRequest(bookingId: string) {
  const { t } = useTranslation();
  const router = useRouter();

  const bookingQuery = useBookingQuery(bookingId);
  const booking = bookingQuery.data;
  const tripQuery = useTripQuery(booking?.tripId);
  const { data: trip } = tripQuery;
  const seatMapQuery = useSeatMapQuery(booking?.tripId);
  const save = useEditBookingRequestMutation();

  const schema = useEditRequestSchema();
  const { control, handleSubmit, reset, formState } = useForm<EditRequestFormValues>({
    resolver: zodResolver(schema),
    defaultValues: getEditRequestDefaults(booking),
  });

  // A cached booking renders before the fetch settles, so the fields are
  // seeded once — resetting again would throw away typing on every refetch.
  const seeded = useRef(false);
  useEffect(() => {
    if (!booking || seeded.current) return;
    reset(getEditRequestDefaults(booking));
    seeded.current = true;
  }, [booking, reset]);

  const requestedSeats = useMemo(() => booking?.seats ?? [], [booking?.seats]);
  const seats = useSeatSelection(seatMapQuery.data, MAX_SEATS_PER_BOOKING, requestedSeats);

  // A seat that was sold while this request waited: the notice names it, and
  // `useSeatSelection` has already dropped it from the selection.
  const lostSeats = useMemo(() => {
    const car = seatMapQuery.data;
    if (!car) return [];
    return requestedSeats.filter(
      (id) => !car.some((seat) => seat.id === id && seat.status === "available"),
    );
  }, [requestedSeats, seatMapQuery.data]);

  const seatsChanged = useMemo(
    () => [...seats.selected].sort().join(",") !== [...requestedSeats].sort().join(","),
    [requestedSeats, seats.selected],
  );

  const canEdit =
    booking?.status === "new" &&
    (!trip || !hasDeparted(trip.date, trip.departTime, trip.departPeriod));

  const submit = handleSubmit(async (values) => {
    if (!booking || seats.selected.length === 0) return;
    try {
      await save.mutateAsync({
        bookingId: booking.id,
        name: values.name.trim(),
        phone: values.phone.replace(/\s/g, ""),
        note: values.note.trim(),
        seats: seats.selected,
      });
      showToast("success", t("editRequest.saved"), t("editRequest.savedSub"));
      if (router.canGoBack()) router.back();
      else router.replace({ pathname: "/passenger/booking/[id]", params: { id: booking.id } });
    } catch {
      showToast("error", t("editRequest.failed"), t("editRequest.failedSub"));
    }
  });

  return {
    booking,
    trip,
    bookingQuery,
    tripQuery,
    seatMapQuery,
    control,
    formState,
    seats,
    lostSeats,
    hasChanges: formState.isDirty || seatsChanged,
    canEdit,
    isSaving: save.isPending,
    submit,
  };
}
