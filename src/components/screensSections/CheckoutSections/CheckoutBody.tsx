import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import { BookedSeatCard } from "@/components/passenger/BookedSeatCard";
import ThemedRefreshControl from "@/components/ui/ThemedRefreshControl";
import { TripSummaryCard } from "@/components/passenger/TripSummaryCard";
import { CheckoutPassengerCard } from "@/components/screensSections/CheckoutSections/CheckoutPassengerCard";
import { CheckoutPaymentNotice } from "@/components/screensSections/CheckoutSections/CheckoutPaymentNotice";
import { CheckoutPolicyCard } from "@/components/screensSections/CheckoutSections/CheckoutPolicyCard";
import { CheckoutPriceCard } from "@/components/screensSections/CheckoutSections/CheckoutPriceCard";
import { CheckoutSeatPassengers } from "@/components/screensSections/CheckoutSections/CheckoutSeatPassengers";
import type { useCheckoutForm } from "@/hooks/useCheckoutForm";
import type { Trip, TripDriver } from "@/lib/api/types";

type Props = {
  trip: Trip;
  driver?: TripDriver;
  form: ReturnType<typeof useCheckoutForm>;
  seatFallback: string;
  refreshing: boolean;
  onRefresh: () => void;
};

/** The scrollable half of checkout: details, payment method, trip recap and
 * the seat ticket preview. */
export function CheckoutBody({
  trip,
  driver,
  form,
  seatFallback,
  refreshing,
  onRefresh,
}: Props) {
  return (
    <KeyboardAwareScrollView
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      bottomOffset={24}
      contentContainerClassName="px-4 gap-3 pb-6"
      refreshControl={
        <ThemedRefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <CheckoutPassengerCard control={form.control} luggageLabel={form.luggageLabel} />
      <CheckoutSeatPassengers form={form} />
      <CheckoutPriceCard seats={form.selectedSeats} />
      <CheckoutPaymentNotice total={form.total} />
      <CheckoutPolicyCard control={form.control} error={form.errors.accepted?.message} />
      <TripSummaryCard trip={trip} driver={driver} />
      <BookedSeatCard
        seat={form.selectedSeats[0]?.id ?? seatFallback}
        name={form.passengerName || "—"}
        frontWindow={(form.selectedSeats[0]?.id ?? seatFallback) === "01"}
      />
    </KeyboardAwareScrollView>
  );
}
