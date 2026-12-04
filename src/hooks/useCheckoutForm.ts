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
import type { Booking, PaymentMethod, Seat, Trip } from "@/lib/api/types";
import { useCreateBookingMutation } from "@/lib/queries/bookingsQueries";
import { useDefaultPaymentMethodQuery } from "@/lib/queries/passengersQueries";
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
  const { data: defaultPayment } = useDefaultPaymentMethodQuery();
  const createBooking = useCreateBookingMutation();

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(schema),
    defaultValues: getCheckoutDefaults(profile?.name, profile?.phone, defaultPayment),
  });

  // The profile and saved payment method load async — each backfills its field
  // once, but only before the passenger has touched it.
  const namePrefilled = useRef(false);
  const phonePrefilled = useRef(false);
  const paymentPrefilled = useRef(false);
  useEffect(() => {
    if (profile && !namePrefilled.current) {
      setValue("name", profile.name);
      namePrefilled.current = true;
    }
  }, [profile, setValue]);
  useEffect(() => {
    const phone = profile?.phone?.trim();
    if (phone && !phonePrefilled.current) {
      setValue("phone", phone);
      phonePrefilled.current = true;
    }
  }, [profile, setValue]);
  useEffect(() => {
    if (defaultPayment && !paymentPrefilled.current) {
      setValue("payment", defaultPayment);
      paymentPrefilled.current = true;
    }
  }, [defaultPayment, setValue]);

  const watchedName = useWatch({ control, name: "name" });
  const passengerName = watchedName?.trim() || profile?.name || "";

  const selectedSeats = useMemo(
    () => (seats ?? []).filter((seat) => seatIds.includes(seat.id)),
    [seats, seatIds],
  );
  const total = selectedSeats.reduce((sum, seat) => sum + seat.price, 0);
  const usd = (total / 70.22).toFixed(2);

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
    if (formErrors.payment) {
      showToast("warning", t("payment.selectMethod"), t("payment.selectMethodSub"));
    } else if (formErrors.name) {
      showToast("error", t("payment.passengerDetails"), t("payment.fullName"));
    }
  };

  const submit = async () => {
    if (!trip || !pendingValues) return;
    setConfirmVisible(false);
    const payment = pendingValues.payment as PaymentMethod;

    showLoading(payment === "hesabpay" ? "Authorizing HesabPay…" : "Reserving seats…");
    try {
      const booking = await createBooking.mutateAsync(
        toCreateBookingInput(trip.id, seatIds, pendingValues, luggageLabel(pendingValues.luggage)),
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
    total,
    usd,
    passengerName,
    luggageLabel,
    profileQuery,
    isBooking: createBooking.isPending,
  };
}
