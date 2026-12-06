import {
  KindFilterSheet,
  RouteFilterSheet,
  SortFilterSheet,
  StatusFilterSheet,
} from "@/components/owner/OwnerTripFilterSheets";
import { SeatsPicker } from "@/components/passenger/SeatsPicker";
import { WhenFilterSheet } from "@/components/ui/WhenFilterSheet";
import type { useOwnerTripsBoard } from "@/hooks/useOwnerTripsBoard";

/** Route, service, seats, when, sort and status pickers for the board. */
export function OwnerTripsSheets({ board }: { board: ReturnType<typeof useOwnerTripsBoard> }) {
  return (
    <>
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
      <SeatsPicker
        visible={board.seatsSheet}
        onClose={() => board.setSeatsSheet(false)}
        value={board.seats}
        onChange={board.setSeats}
      />
      <WhenFilterSheet
        visible={board.whenSheet}
        onClose={() => board.setWhenSheet(false)}
        value={board.when}
        onApply={board.setWhen}
      />
      <SortFilterSheet
        visible={board.sortSheet}
        onClose={() => board.setSortSheet(false)}
        value={board.sort}
        onSelect={board.setSort}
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
