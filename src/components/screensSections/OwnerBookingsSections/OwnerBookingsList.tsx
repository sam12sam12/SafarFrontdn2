import { OwnerTripBookingsCard } from "@/components/owner/OwnerTripBookingsCard";
import { EmptyState } from "@/components/ui/EmptyState";
import LazyMountView from "@/components/ui/LazyMountView";
import type { OwnerBookingsBoard } from "@/hooks/useOwnerBookingsBoard";

export function OwnerBookingsList({ board }: { board: OwnerBookingsBoard }) {
  const { t, groups, findDriver, tripMetrics, busy, hasFilters, status, kind, search } = board;

  return (
    <LazyMountView className="gap-3 mt-3">
      {groups.length === 0 ? (
        <EmptyState
          icon={status === "new" ? "inbox" : "confirmation-number"}
          title={status === "new" ? t("owner.noPendingRequests") : t("owner.nothingHere")}
          description={
            !hasFilters ? t("owner.requestsEmptyBody") : t("owner.bookingsEmptyFilterBody")
          }
          actionLabel={hasFilters ? t("common.clearAll") : undefined}
          onAction={hasFilters ? board.clearFilters : undefined}
          position="top"
        />
      ) : (
        groups.map((group) => (
          <OwnerTripBookingsCard
            key={group.trip.id}
            trip={group.trip}
            driver={findDriver(group.trip.driverId)}
            bookings={group.bookings}
            {...tripMetrics(group.trip.id)}
            busy={busy}
            onOpenBooking={board.openBooking}
            onAccept={board.acceptBooking}
            onDecline={board.declineBooking}
          />
        ))
      )}
    </LazyMountView>
  );
}
