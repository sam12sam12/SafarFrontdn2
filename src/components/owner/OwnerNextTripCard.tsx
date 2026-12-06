import type { Trip, TripDriver } from "@/lib/api/types";

import { TripCard } from "../trip/TripCard";

type Props = {
  trip: Trip;
  driver?: TripDriver;
  onPress: () => void;
};

/** The owner's next departure — the exact trip card, painted on the gradient. */
export function OwnerNextTripCard({ trip, driver, onPress }: Props) {
  return (
    <TripCard
      trip={trip}
      driver={driver}
      variant="owner"
      featured
      onPress={onPress}
      onAction={onPress}
    />
  );
}
