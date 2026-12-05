import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { MapPanel } from "@/components/passenger/MapPanel";
import { TrackingActions } from "@/components/screensSections/TrackingSections/TrackingActions";
import {
  TrackingDriverCard,
  TrackingMilestonesCard,
} from "@/components/screensSections/TrackingSections/TrackingDriverCard";
import { TrackingStatusCard } from "@/components/screensSections/TrackingSections/TrackingStatusCard";
import { TrackingSkeleton } from "@/components/skeletons/PassengerSkeletons";
import { AppHeader } from "@/components/ui/AppHeader";
import { LazyMountView } from "@/components/ui/LazyMountView";
import { Screen } from "@/components/ui/Screen";

import { Skeleton } from "@/components/ui/Skeleton";
import { useRefreshQueries } from "@/hooks/useRefreshQueries";
import { useTrackingDetail } from "@/hooks/useTrackingDetail";
import { refreshTracking } from "@/utils/helpers/refreshers";

export default function TrackingScreen() {
  const { t } = useTranslation();
  const detail = useTrackingDetail();
  const { isRefreshing, onRefresh } = useRefreshQueries(
    refreshTracking(detail.trip?.id, detail.trip?.driverId),
  );
  const { trip, progress, loading } = detail;

  if (loading || !trip) {
    return (
      <Screen contentClassName="pb-8">
        <AppHeader title={t("tracking.title")} />
        <TrackingSkeleton />
      </Screen>
    );
  }

  return (
    <Screen
      contentClassName="pb-8"
      refreshing={isRefreshing}
      onRefresh={onRefresh}
    >
      <AppHeader title={t("tracking.title")} subtitle={t("tracking.subtitle", { code: trip.code })} />

      <View className="px-4 gap-3">
        {/* the corridor map is the expensive part — status and driver cards
         * below mount immediately with it */}
        <LazyMountView placeholder={<Skeleton className="h-47.5 w-full rounded-lg" />}>
          <MapPanel progress={progress} location={trip.locationLabel} />
        </LazyMountView>
        <TrackingStatusCard detail={detail} />
        <TrackingDriverCard detail={detail} />
        <TrackingMilestonesCard detail={detail} />
        <TrackingActions tripId={trip.id} />
      </View>
    </Screen>
  );
}
