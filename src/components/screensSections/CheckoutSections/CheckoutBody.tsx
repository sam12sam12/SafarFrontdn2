import { RefreshControl } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import { BookedSeatCard } from "@/components/passenger/BookedSeatCard";
import { TripSummaryCard } from "@/components/passenger/TripSummaryCard";
import { CheckoutPassengerCard } from "@/components/screensSections/CheckoutSections/CheckoutPassengerCard";
import { CheckoutPaymentMethods } from "@/components/screensSections/CheckoutSections/CheckoutPaymentMethods";
import type { useCheckoutForm } from "@/hooks/useCheckoutForm";
import type { Driver, Trip } from "@/lib/api/types";

type Props = {
  trip: Trip;
  driver?: Driver;
  form: ReturnType<typeof useCheckoutForm>;
  seatFallback: string;
  refreshing: boolean;
  onRefresh: () => void;
  tintColor: string;
  backgroundColor: string;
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
  tintColor,
  backgroundColor,
}: Props) {
  return (
    <KeyboardAwareScrollView
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      bottomOffset={24}
      contentContainerClassName="px-4 gap-3 pb-52"
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={tintColor}
          colors={[tintColor]}
          progressBackgroundColor={backgroundColor}
        />
      }
    >
      <CheckoutPassengerCard control={form.control} luggageLabel={form.luggageLabel} />
      <CheckoutPaymentMethods control={form.control} error={form.errors.payment?.message} />
      <TripSummaryCard trip={trip} driver={driver} />
      <BookedSeatCard seat={form.selectedSeats[0]?.id ?? seatFallback} name={form.passengerName || "—"} />
    </KeyboardAwareScrollView>
  );
}
