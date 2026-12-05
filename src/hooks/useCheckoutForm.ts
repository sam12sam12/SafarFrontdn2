import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useRef, useState } from "react";
import { type FieldErrors, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

import {
  type CheckoutFormValues,
  getCheckoutDefaults,
  toCreateBookingInput,
  useCheckoutSchema,
} from "@/Schemas/checkoutSchema";
import { showToast } from "@/components/ui/Toast";
import type { Booking, Seat, Trip } from "@/lib/api/types";
import { useCreateBookingMutation } from "@/lib/queries/bookingsQueries";
import { useSavedPassengersQuery } from "@/lib/queries/passengersQueries";
import { useProfileQuery } from "@/lib/queries/statsQueries";
import { dismissLoading, showLoading } from "@/Stores/useLoadingStore";

export type SeatPassengerDraft = { name: string; phone: string };

const EMPTY_PASSENGER: SeatPassengerDraft = { name: "", phone: "" };

/** Everything the checkout screen needs from the form: defaults backfilled
 * from the account, per-seat passengers, the live seat total, confirmation
 * state and the booking call. The screen only renders. */
export function useCheckoutForm({
  trip,
  seats,
  seatIds,
  onBooked,
}: {
  trip?: Trip;
  seats?: Seat[];
  seatIds: string[];
  onBooked: (booking: Booking) => void;
}) {
  const { t } = useTranslation();
  const schema = useCheckoutSchema();
  const profileQuery = useProfileQuery();
  const { data: profile } = profileQuery;
  const savedPassengersQuery = useSavedPassengersQuery();
  const createBooking = useCreateBookingMutation();

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors, isDirty },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(schema),
    defaultValues: getCheckoutDefaults(profile?.name),
  });

  // The account name backfills once, without making an untouched form look
  // dirty (the unsaved-changes guard keys off isDirty).
  const namePrefilled = useRef(false);
  useEffect(() => {
    if (profile?.name && !namePrefilled.current) {
      setValue("name", profile.name, { shouldDirty: false, shouldValidate: false });
      namePrefilled.current = true;
    }
  }, [profile?.name, setValue]);

  const primarySeat = seatIds[0] ?? "01";
  const extraSeats = useMemo(
    () => seatIds.filter((seatId) => seatId !== primarySeat),
    [seatIds, primarySeat],
  );

  // Seat 1 uses the main contact fields; every other seat gets its own
  // identity here. The seats are fixed by the route params for this screen's
  // lifetime, so the drafts can be seeded once at mount.
  const [seatPassengers, setSeatPassengers] = useState<Record<string, SeatPassengerDraft>>(() =>
    Object.fromEntries(
      seatIds
        .filter((seatId) => seatId !== primarySeat)
        .map((seatId) => [seatId, { ...EMPTY_PASSENGER }]),
    ),
  );

  const setSeatPassenger = (seatId: string, patch: Partial<SeatPassengerDraft>) => {
    setSeatPassengers((current) => ({
      ...current,
      [seatId]: { ...(current[seatId] ?? EMPTY_PASSENGER), ...patch },
    }));
  };

  const applySavedPassenger = (
    seatId: string,
    passenger: { name: string; phone: string },
  ) => {
    if (seatId === primarySeat) {
      setValue("name", passenger.name, { shouldDirty: true, shouldValidate: true });
      setValue("phone", passenger.phone, { shouldDirty: true, shouldValidate: true });
      return;
    }
    setSeatPassenger(seatId, { name: passenger.name, phone: passenger.phone });
  };

  const watched = useWatch({ control });
  const passengerName = watched.name?.trim() || profile?.name || "";

  const selectedSeats = useMemo(
    () => (seats ?? []).filter((seat) => seatIds.includes(seat.id)),
    [seats, seatIds],
  );
  const total = selectedSeats.reduce((sum, seat) => sum + seat.price, 0);

  const extrasDirty = Object.entries(seatPassengers).some(
    ([seatId, passenger]) =>
      seatId !== primarySeat && Boolean(passenger.name.trim() || passenger.phone.trim()),
  );

  const luggageLabel = (luggage: string) =>
    luggage === "0"
      ? t("payment.luggageNone")
      : t("payment.luggageBags", { count: Number(luggage) });

  const [confirmVisible, setConfirmVisible] = useState(false);
  const [pendingValues, setPendingValues] = useState<CheckoutFormValues | null>(null);

  const requestConfirm = (values: CheckoutFormValues) => {
    if (!trip || selectedSeats.length === 0) return;

    for (const seatId of extraSeats) {
      if ((seatPassengers[seatId]?.name ?? "").trim().length < 2) {
        showToast(
          "warning",
          t("payment.seatPassengerTitle"),
          t("payment.seatPassengerMissing", { seat: seatId }),
        );
        return;
      }
    }

    setPendingValues(values);
    setConfirmVisible(true);
  };

  const onInvalid = (formErrors: FieldErrors<CheckoutFormValues>) => {
    if (formErrors.accepted) {
      showToast("warning", t("payment.policyTitle"), t("payment.acceptPolicyError"));
    } else if (formErrors.name) {
      showToast("error", t("payment.passengerDetails"), t("payment.fullName"));
    }
  };

  const submit = async () => {
    if (!trip || !pendingValues) return;
    setConfirmVisible(false);

    const passengers = seatIds.map((seatId) => {
      if (seatId === primarySeat) {
        return {
          seatId,
          name: pendingValues.name.trim(),
          phone: pendingValues.phone.replace(/\s/g, ""),
        };
      }
      const passenger = seatPassengers[seatId] ?? EMPTY_PASSENGER;
      return {
        seatId,
        name: passenger.name.trim(),
        phone: passenger.phone.replace(/\s/g, ""),
      };
    });

    showLoading(t("payment.sendingRequest"));
    try {
      const booking = await createBooking.mutateAsync(
        toCreateBookingInput(
          trip.id,
          seatIds,
          pendingValues,
          luggageLabel(pendingValues.luggage),
          passengers,
        ),
      );
      dismissLoading();
      onBooked(booking);
    } catch {
      dismissLoading();
      showToast("error", t("payment.failedTitle"), t("payment.failedBody"));
    }
  };

  return {
    control,
    errors,
    handleSubmit,
    requestConfirm,
    onInvalid,
    submit,
    confirmVisible,
    setConfirmVisible,
    selectedSeats,
    seatIds,
    primarySeat,
    extraSeats,
    seatPassengers,
    setSeatPassenger,
    applySavedPassenger,
    savedPassengers: savedPassengersQuery.data ?? [],
    total,
    passengerName,
    luggageLabel,
    profileQuery,
    isBooking: createBooking.isPending,
    hasChanges: isDirty || extrasDirty,
  };
}
