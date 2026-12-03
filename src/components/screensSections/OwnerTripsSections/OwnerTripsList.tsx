import { useRouter } from "expo-router";
import { View } from "react-native";

import { OwnerNextTripCard } from "@/components/owner/OwnerNextTripCard";
import { OwnerTripCard } from "@/components/owner/OwnerTripCard";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import LazyMountView from "@/components/ui/LazyMountView";
import type { useOwnerTripsBoard } from "@/hooks/useOwnerTripsBoard";

/** The highlighted next departure, then the rest of the day's board. */
export function OwnerTripsList({ board }: { board: ReturnType<typeof useOwnerTripsBoard> }) {
  const router = useRouter();
  const { t, upcoming, rest, driverOf, tripCount, anyFilterActive, clearFilters } = board;

  const open = (id: string) =>
    router.push({ pathname: "/owner/trip/[id]", params: { id } });

  return (
    <LazyMountView className="gap-3">
      {upcoming ? (
        <OwnerNextTripCard
          trip={upcoming}
          driver={driverOf(upcoming.driverId)}
          onPress={() => open(upcoming.id)}
        />
      ) : null}

      {rest.length === 0 ? (
        <Card className="py-2">
          <EmptyState
            icon="route"
            title={tripCount === 0 ? t("owner.noTripsTitle") : t("owner.emptyFilter")}
            description={tripCount === 0 ? t("owner.noTripsBody") : t("owner.emptyFilterBody")}
            actionLabel={anyFilterActive ? t("common.clearAll") : t("owner.scheduleTripCta")}
            onAction={anyFilterActive ? clearFilters : () => router.push("/owner/schedule")}
            position="top"
          />
        </Card>
      ) : (
        rest.map((trip) => (
          <OwnerTripCard
            key={trip.id}
            trip={trip}
            driver={driverOf(trip.driverId)}
            onPress={() => open(trip.id)}
            onAssign={() =>
              router.push({ pathname: "/owner/trip/edit/[id]", params: { id: trip.id } })
            }
          />
        ))
      )}
    </LazyMountView>
  );
}
