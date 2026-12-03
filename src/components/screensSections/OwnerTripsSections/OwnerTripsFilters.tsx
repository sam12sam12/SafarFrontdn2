import { ScrollView, View } from "react-native";

import { ClearFiltersChip } from "@/components/ui/ClearFiltersChip";
import { FilterTriggerChip } from "@/components/ui/FilterTriggerChip";
import type { useOwnerTripsBoard } from "@/hooks/useOwnerTripsBoard";

/** The date / route / kind / status chips above the board. */
export function OwnerTripsFilters({ board }: { board: ReturnType<typeof useOwnerTripsBoard> }) {
  const {
    dayLabel,
    routeChipLabel,
    kindChipLabel,
    statusChipLabel,
    anyFilterActive,
    clearFilters,
    routeFilter,
    kindFilter,
    statusFilter,
    setDateSheet,
    setRouteSheet,
    setKindSheet,
    setStatusSheet,
  } = board;

  return (
    <View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-2 pr-4 items-center"
      >
        {anyFilterActive ? <ClearFiltersChip onPress={clearFilters} /> : null}
        <FilterTriggerChip label={dayLabel} active onPress={() => setDateSheet(true)} />
        <FilterTriggerChip
          label={routeChipLabel}
          active={routeFilter !== "all"}
          onPress={() => setRouteSheet(true)}
        />
        <FilterTriggerChip
          label={kindChipLabel}
          active={kindFilter !== "all"}
          onPress={() => setKindSheet(true)}
        />
        <FilterTriggerChip
          label={statusChipLabel}
          active={statusFilter !== "all"}
          onPress={() => setStatusSheet(true)}
        />
      </ScrollView>
    </View>
  );
}
