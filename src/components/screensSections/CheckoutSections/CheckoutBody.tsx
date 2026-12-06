import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import ThemedRefreshControl from "@/components/ui/ThemedRefreshControl";
import { TripSummaryCard } from "@/components/passenger/TripSummaryCard";
import { CheckoutPassengerCard } from "@/components/screensSections/CheckoutSections/CheckoutPassengerCard";
import { CheckoutPaymentNotice } from "@/components/screensSections/CheckoutSections/CheckoutPaymentNotice";
import { CheckoutPolicyCard } from "@/components/screensSections/CheckoutSections/CheckoutPolicyCard";
import { CheckoutPriceCard } from "@/components/screensSections/CheckoutSections/CheckoutPriceCard";
import type { useCheckoutForm } from "@/hooks/useCheckoutForm";
import type { Trip, TripDriver } from "@/lib/api/types";

type Props = {
  trip: Trip;
  driver?: TripDriver;
  form: ReturnType<typeof useCheckoutForm>;
  refreshing: boolean;
  onRefresh: () => void;
};

/** The scrollable half of checkout: details, fare breakdown with the
 * selected-seat cabin, payment method, terms and the trip recap. */
export function CheckoutBody({
  trip,
  driver,
  form,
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
      <CheckoutPriceCard seats={form.selectedSeats} allSeats={form.allSeats} />
      <CheckoutPaymentNotice total={form.total} />
      <CheckoutPolicyCard control={form.control} error={form.errors.accepted?.message} />
      <TripSummaryCard trip={trip} driver={driver} />
    </KeyboardAwareScrollView>
  );
}
