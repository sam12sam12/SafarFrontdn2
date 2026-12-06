import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useRef, useState } from "react";
import { type FieldErrors, useForm } from "react-hook-form";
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
import { useProfileQuery } from "@/lib/queries/statsQueries";
import { dismissLoading, showLoading } from "@/Stores/useLoadingStore";

/** Everything the checkout screen needs from the form: defaults backfilled
 * from the account, the live seat total, confirmation state and the booking
 * call. The screen only renders. */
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

  const selectedSeats = useMemo(
    () => (seats ?? []).filter((seat) => seatIds.includes(seat.id)),
    [seats, seatIds],
  );
  const total = selectedSeats.reduce((sum, seat) => sum + seat.price, 0);

  const luggageLabel = (luggage: string) =>
    luggage === "0"
      ? t("payment.luggageNone")
      : t("payment.luggageBags", { count: Number(luggage) });

  const [confirmVisible, setConfirmVisible] = useState(false);
  const [pendingValues, setPendingValues] = useState<CheckoutFormValues | null>(null);

  const requestConfirm = (values: CheckoutFormValues) => {
    if (!trip || selectedSeats.length === 0) return;
    setPendingValues(values);
    setConfirmVisible(true);
  };

  const onInvalid = (formErrors: FieldErrors<CheckoutFormValues>) => {
    if (formErrors.accepted) {
      showToast("warning", t("payment.policyTitle"), t("payment.acceptPolicyError"));
    } else if (formErrors.phone) {
      showToast(
        "error",
        t("payment.passengerDetails"),
        formErrors.phone.message ?? t("payment.phoneRequired"),
      );
    } else if (formErrors.name) {
      showToast("error", t("payment.passengerDetails"), t("payment.fullName"));
    }
  };

  const submit = async () => {
    if (!trip || !pendingValues) return;
    setConfirmVisible(false);

    showLoading(t("payment.sendingRequest"));
    try {
      const booking = await createBooking.mutateAsync(
        toCreateBookingInput(
          trip.id,
          seatIds,
          pendingValues,
          luggageLabel(pendingValues.luggage),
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
    allSeats: seats ?? [],
    seatIds,
    total,
    luggageLabel,
    profileQuery,
    isBooking: createBooking.isPending,
    hasChanges: isDirty,
  };
}
