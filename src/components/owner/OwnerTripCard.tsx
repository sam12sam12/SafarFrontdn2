import type { Trip, TripDriver } from "@/lib/api/types";

import { TripCard } from "../trip/TripCard";

type Props = {
  trip: Trip;
  driver?: TripDriver;
  onPress: () => void;
};

/** Dashboard trip row — no seat picker, driver and money instead. */
export function OwnerTripCard({ trip, driver, onPress }: Props) {
  return (
    <TripCard
      trip={trip}
      driver={driver}
      variant="owner"
      onPress={onPress}
      onAction={onPress}
    />
  );
}
