import type { Trip, TripDriver } from "@/lib/api/types";

import { TripCard } from "../trip/TripCard";

type Props = {
  trip: Trip;
  driver?: TripDriver;
  seatsAvailable: number;
  onOpen: () => void;
};

/** Passenger search result — the shared trip card; it opens the trip, where
 * the passenger picks seats. */
export function SearchTripCard({ trip, driver, seatsAvailable, onOpen }: Props) {
  return (
    <TripCard
      trip={trip}
      driver={driver}
      variant="passenger"
      seatsAvailable={seatsAvailable}
      onPress={onOpen}
    />
  );
}
