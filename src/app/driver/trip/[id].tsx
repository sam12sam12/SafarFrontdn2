import { View } from "react-native";

import { DriverTripCabinCard } from "@/components/screensSections/DriverTripSections/DriverTripCabinCard";
import { DriverTripActionBar } from "@/components/screensSections/DriverTripSections/DriverTripActionBar";
import { DriverTripManifestCard } from "@/components/screensSections/DriverTripSections/DriverTripManifestCard";
import { DriverTripMilestonesCard } from "@/components/screensSections/DriverTripSections/DriverTripMilestonesCard";
import { DriverTripStatusCard } from "@/components/screensSections/DriverTripSections/DriverTripStatusCard";
import { DriverTripDetailsSkeleton } from "@/components/skeletons/DriverSkeletons";
import { DriverLoadError } from "@/components/screensSections/DriverTripsSections/DriverLoadError";
import { TripRouteHero } from "@/components/trip/TripRouteHero";
import { TripMap } from "@/components/trip/TripMap";
import { AppHeader } from "@/components/ui/AppHeader";
import { LazyMountView } from "@/components/ui/LazyMountView";
import { Screen } from "@/components/ui/Screen";
import { Skeleton } from "@/components/ui/Skeleton";
import { useDriverTripDetail } from "@/hooks/useDriverTripDetail";
import { useRefreshQueries } from "@/hooks/useRefreshQueries";
import { formatTripDate } from "@/lib/dates";
import { refreshDriverTrip } from "@/utils/helpers/refreshers";

/**
 * A driver's view of a departure — the same screen the passenger sees (hero,
 * map, status card, milestones) with the cabin manifest in place of booking
 * actions. The bottom bar moves the departure through boarding, departure and
 * completion; the manifest below it records each seat and its cash.
 */
export default function DriverTripDetailsScreen() {
  const screen = useDriverTripDetail();
  const { t, i18n, trip, driver, loading, isError, refetch } = screen;
  const { isRefreshing, onRefresh } = useRefreshQueries(refreshDriverTrip(trip?.id));

  return (
    <Screen
      contentClassName="pb-8"
      refreshing={isRefreshing}
      onRefresh={onRefresh}
      footer={trip ? <DriverTripActionBar screen={screen} /> : undefined}
    >
      <AppHeader title={t("trip.title")} />

      {isError && !trip ? (
        <DriverLoadError
          title={t("driver.errors.tripTitle")}
          body={t("driver.errors.tripBody")}
          onRetry={refetch}
        />
      ) : loading || !trip ? (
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
          <DriverTripManifestCard screen={screen} />
          <DriverTripMilestonesCard screen={screen} />
        </View>
      )}
    </Screen>
  );
}
