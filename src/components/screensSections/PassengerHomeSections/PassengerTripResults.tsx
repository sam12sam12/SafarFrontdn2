import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

import { SearchTripCard } from "@/components/passenger/SearchTripCard";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import type { PassengerSearch } from "@/hooks/usePassengerSearch";

/** The departure results, each opening its detail or straight to seats. */
export function PassengerTripResults({ search }: { search: PassengerSearch }) {
  const router = useRouter();
  const { t } = useTranslation();
  const { results, drivers, filters } = search;

  if (results.length === 0) {
    return (
      <Card className="py-2">
        <EmptyState
          icon="search-off"
          title={t("search.emptyTitle")}
          description={t("search.emptyMessage")}
        />
      </Card>
    );
  }

  return (
    <>
      {results.map((trip) => (
        <SearchTripCard
          key={trip.id}
          trip={trip}
          driver={drivers?.find((driver) => driver.id === trip.driverId)}
          seatsAvailable={Math.max(trip.seatsTotal - trip.seatsBooked, 0)}
          onOpen={() => router.push({ pathname: "/passenger/trip/[id]", params: { id: trip.id } })}
          onSelect={() =>
            router.push({
              pathname: "/passenger/seats/[id]",
              params: { id: trip.id, seats: String(filters.seats) },
            })
          }
        />
      ))}
    </>
  );
}
