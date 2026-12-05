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

  // Up to four seats per booking, independent of whatever the checkout URL
  // later carries. The previous cap was read from `params.seats` — a param
  // this screen never receives — so it always resolved to one.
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

      {tripQuery.isLoading || seatsQuery.isLoading || !trip ? (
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
            selected={seats.selected}
            seatById={seats.seatById}
            onToggle={seats.toggle}
          />
          <SeatPickupCard />
          <SeatTravelType firstSeat={seats.selected[0]} />
        </View>
      )}
    </Screen>
  );
}
