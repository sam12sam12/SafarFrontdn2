import { TripCard } from "@/components/trip/TripCard";
import type { Driver, Trip } from "@/lib/api/types";

type HeroProps = {
  trip: Trip;
  driver?: Driver;
  onPress: () => void;
};

/**
 * The driver's next departure — the exact trip card, painted on the gradient
 * like the owner dashboard's next departure.
 */
export function DriverHeroCard({ trip, driver, onPress }: HeroProps) {
  return <TripCard trip={trip} driver={driver} variant="driver" featured onPress={onPress} />;
}

type ScheduleProps = {
  trip: Trip;
  driver?: Driver;
  onPress: () => void;
};

export function DriverScheduleCard({ trip, driver, onPress }: ScheduleProps) {
  return <TripCard trip={trip} driver={driver} variant="driver" onPress={onPress} />;
}
