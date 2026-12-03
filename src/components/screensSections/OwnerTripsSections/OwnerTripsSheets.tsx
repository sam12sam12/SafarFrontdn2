import {
  KindFilterSheet,
  RouteFilterSheet,
  StatusFilterSheet,
} from "@/components/owner/OwnerTripFilterSheets";
import { DatePickerSheet } from "@/components/ui/DatePickerSheet";
import type { useOwnerTripsBoard } from "@/hooks/useOwnerTripsBoard";

/** Date, route, kind and status pickers for the board filters. */
export function OwnerTripsSheets({ board }: { board: ReturnType<typeof useOwnerTripsBoard> }) {
  return (
    <>
      <DatePickerSheet
        visible={board.dateSheet}
        onClose={() => board.setDateSheet(false)}
        value={board.day}
        onChange={board.setDay}
      />
      <RouteFilterSheet
        visible={board.routeSheet}
        onClose={() => board.setRouteSheet(false)}
        value={board.routeFilter}
        onSelect={board.setRouteFilter}
      />
      <KindFilterSheet
        visible={board.kindSheet}
        onClose={() => board.setKindSheet(false)}
        value={board.kindFilter}
        onSelect={board.setKindFilter}
      />
      <StatusFilterSheet
        visible={board.statusSheet}
        onClose={() => board.setStatusSheet(false)}
        value={board.statusFilter}
        onSelect={board.setStatusFilter}
      />
    </>
  );
}
