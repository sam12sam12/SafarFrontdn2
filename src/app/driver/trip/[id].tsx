import { View } from "react-native";

import { DriverTripCabinCard } from "@/components/screensSections/DriverTripSections/DriverTripCabinCard";
import { DriverTripMilestonesCard } from "@/components/screensSections/DriverTripSections/DriverTripMilestonesCard";
import { DriverTripStatusCard } from "@/components/screensSections/DriverTripSections/DriverTripStatusCard";
import { DriverTripDetailsSkeleton } from "@/components/skeletons/DriverSkeletons";
import { TripRouteHero } from "@/components/trip/TripRouteHero";
import { TripMap } from "@/components/trip/TripMap";
import { AppHeader } from "@/components/ui/AppHeader";
import { LazyMountView } from "@/components/ui/LazyMountView";
import { Screen } from "@/components/ui/Screen";
import { Skeleton } from "@/components/ui/Skeleton";
import { useDriverTripDetail } from "@/hooks/useDriverTripDetail";
import { useRefreshQueries } from "@/hooks/useRefreshQueries";
import { formatTripDate } from "@/lib/dates";
import { refreshTripAndSeats } from "@/utils/helpers/refreshers";

/**
 * A driver's view of a departure — the same screen the passenger sees (hero,
 * map, status card, milestones) with the cabin manifest in place of booking
 * actions. Nothing to buy here, so there is no bottom action bar.
 */
export default function DriverTripDetailsScreen() {
  const screen = useDriverTripDetail();
  const { t, i18n, trip, driver, loading } = screen;
  const { isRefreshing, onRefresh } = useRefreshQueries(refreshTripAndSeats(trip?.id));

  return (
    <Screen
      contentClassName="pb-8"
      refreshing={isRefreshing}
      onRefresh={onRefresh}
    >
      <AppHeader title={t("trip.title")} />

      {loading || !trip ? (
        <DriverTripDetailsSkeleton />
      ) : (
        <View className="px-4 gap-3">
          <TripRouteHero
            trip={trip}
            driver={driver ?? undefined}
            dateText={formatTripDate(trip.date, i18n.language)}
          />

          {/* the map is a native view — mount it once the push transition is
           * over instead of competing with it */}
          <LazyMountView placeholder={<Skeleton className="h-47.5 w-full rounded-lg" />}>
            <TripMap height={190} driver={driver ?? undefined} from={trip.from} to={trip.to} />
          </LazyMountView>

          <DriverTripStatusCard screen={screen} />
          <DriverTripCabinCard screen={screen} />
          <DriverTripMilestonesCard screen={screen} />
        </View>
      )}
    </Screen>
  );
}
