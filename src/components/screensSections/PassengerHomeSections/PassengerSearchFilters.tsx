import { ScrollView } from "react-native";

import { ClearFiltersChip } from "@/components/ui/ClearFiltersChip";
import { FilterTriggerChip } from "@/components/ui/FilterTriggerChip";
import type { PassengerSearch } from "@/hooks/usePassengerSearch";

/** Route / service / seats / when / sort chips under the section title. */
export function PassengerSearchFilters({ search }: { search: PassengerSearch }) {
  const { t, labels, filters, sheets, anyFilterActive, clearAllFilters } = search;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      className="-mx-4"
      contentContainerClassName="gap-2 px-4 items-center"
    >
      {anyFilterActive ? <ClearFiltersChip onPress={clearAllFilters} /> : null}
      <FilterTriggerChip
        label={labels.routeLabel}
        active={filters.route !== "all"}
        onPress={() => sheets.setRouteSheet(true)}
      />
      <FilterTriggerChip
        label={labels.serviceLabel}
        active={filters.service !== "all"}
        onPress={() => sheets.setServiceSheet(true)}
      />
      <FilterTriggerChip
        label={
          filters.seats === null
            ? t("home.anySeats")
            : `${filters.seats} ${filters.seats === 1 ? t("common.seat") : t("common.seats")}`
        }
        active={filters.seats !== null}
        onPress={() => sheets.setSeatsSheet(true)}
      />
      <FilterTriggerChip
        label={labels.whenLabel}
        active={filters.when.date !== null || filters.when.time !== null}
        onPress={() => sheets.setWhenSheet(true)}
      />
      <FilterTriggerChip
        label={labels.sortLabel}
        active={filters.sort !== "earliest"}
        onPress={() => sheets.setSortSheet(true)}
      />
    </ScrollView>
  );
}
