import { ScrollView } from "react-native";

import { ClearFiltersChip } from "@/components/ui/ClearFiltersChip";
import { FilterTriggerChip } from "@/components/ui/FilterTriggerChip";
import type { useOwnerTripsBoard } from "@/hooks/useOwnerTripsBoard";

/** The same direction / service / seats / when / sort chips as the passenger
 * home, plus the desk-only status chip — same order, same behaviour. */
export function OwnerTripsFilters({ board }: { board: ReturnType<typeof useOwnerTripsBoard> }) {
  const {
    routeLabel,
    serviceLabel,
    seatsLabel,
    whenLabel,
    sortLabel,
    statusChipLabel,
    routeFilter,
    kindFilter,
    seats,
    whenActive,
    sort,
    statusFilter,
    anyFilterActive,
    clearFilters,
    setRouteSheet,
    setKindSheet,
    setSeatsSheet,
    setWhenSheet,
    setSortSheet,
    setStatusSheet,
  } = board;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      className="-mx-4"
      contentContainerClassName="gap-2 px-4 items-center"
    >
      {anyFilterActive ? <ClearFiltersChip onPress={clearFilters} /> : null}
      <FilterTriggerChip
        label={routeLabel}
        active={routeFilter !== "all"}
        onPress={() => setRouteSheet(true)}
      />
      <FilterTriggerChip
        label={serviceLabel}
        active={kindFilter !== "all"}
        onPress={() => setKindSheet(true)}
      />
      <FilterTriggerChip
        label={seatsLabel}
        active={seats !== null}
        onPress={() => setSeatsSheet(true)}
      />
      <FilterTriggerChip
        label={whenLabel}
        active={whenActive}
        onPress={() => setWhenSheet(true)}
      />
      <FilterTriggerChip
        label={sortLabel}
        active={sort !== "earliest"}
        onPress={() => setSortSheet(true)}
      />
      <FilterTriggerChip
        label={statusChipLabel}
        active={statusFilter !== "all"}
        onPress={() => setStatusSheet(true)}
      />
    </ScrollView>
  );
}
