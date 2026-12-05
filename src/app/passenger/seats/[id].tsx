import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { TripRouteHero } from "@/components/trip/TripRouteHero";
import { SeatCabinCard } from "@/components/screensSections/SeatSelectionSections/SeatCabinCard";
import { SeatPickupCard } from "@/components/screensSections/SeatSelectionSections/SeatPickupCard";
import { SeatSelectionFooter } from "@/components/screensSections/SeatSelectionSections/SeatSelectionFooter";
import { SeatTravelType } from "@/components/screensSections/SeatSelectionSections/SeatTravelType";
import { SeatSelectionSkeleton } from "@/components/skeletons/PassengerSkeletons";
import { AppHeader } from "@/components/ui/AppHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen } from "@/components/ui/Screen";
import { useRefreshQueries } from "@/hooks/useRefreshQueries";
import { useSeatSelection } from "@/hooks/useSeatSelection";
import { requireAuth } from "@/lib/auth/requireAuth";
import { formatTripDate } from "@/lib/dates";
import { useDriverQuery } from "@/lib/queries/driversQueries";
import { useSeatMapQuery, useTripQuery } from "@/lib/queries/tripsQueries";
import { refreshTripAndSeats } from "@/utils/helpers/refreshers";

const MAX_SEATS_PER_BOOKING = 4;

export default function SeatSelectionScreen() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const params = useLocalSearchParams<{ id: string; seats?: string }>();

  const tripQuery = useTripQuery(params.id);
  const seatsQuery = useSeatMapQuery(params.id);
  const { isRefreshing, onRefresh } = useRefreshQueries(refreshTripAndSeats(params.id));
  const { data: trip } = tripQuery;
  const { data: driver } = useDriverQuery(trip?.driverId);
  // Four per booking, not the screen's (never sent) `seats` param.
  const seats = useSeatSelection(seatsQuery.data, MAX_SEATS_PER_BOOKING);

  return (
    <Screen
      contentClassName="pb-48"
      refreshing={isRefreshing}
      onRefresh={onRefresh}
      footer={
        trip ? (
          <SeatSelectionFooter
            summary={seats.summary}
            total={seats.total}
            disabled={seats.selected.length === 0}
            onContinue={requireAuth(() =>
              router.push({
                pathname: "/passenger/checkout/[id]",
                params: { id: params.id, seats: seats.selected.join(",") },
              }),
            )}
          />
        ) : null
      }
    >
      <AppHeader title={t("seats.title")} />

      {tripQuery.isError || seatsQuery.isError ? (
        <EmptyState
          icon="cloud-off"
          title={t("common.loadFailedTitle")}
          description={t("common.loadFailedBody")}
          actionLabel={t("common.retry")}
          onAction={() => { tripQuery.refetch(); seatsQuery.refetch(); }}
          position="top"
        />
      ) : tripQuery.isLoading || seatsQuery.isLoading || !trip ? (
        <SeatSelectionSkeleton />
      ) : (
        <View className="px-4 gap-3">
          <TripRouteHero
            trip={trip}
            driver={driver ?? undefined}
            onDriverPress={
              trip.driverId
                ? () =>
                    router.push({
                      pathname: "/passenger/driver/[id]",
                      params: { id: trip.driverId! },
                    })
                : undefined
            }
            dateText={formatTripDate(trip.date, i18n.language)}
          />
          <SeatCabinCard
            driver={driver ?? undefined}
            trip={trip}
            selected={seats.selected}
            seatById={seats.seatById}
            onToggle={seats.toggle}
          />
          <SeatPickupCard trip={trip} />
          <SeatTravelType firstSeat={seats.selected[0]} />
        </View>
      )}
    </Screen>
  );
}
