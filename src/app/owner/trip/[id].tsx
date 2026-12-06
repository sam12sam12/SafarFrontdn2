import { View } from "react-native";

import { TripMap } from "@/components/trip/TripMap";
import { TripRouteHero } from "@/components/trip/TripRouteHero";
import { OwnerTripCabinCard } from "@/components/screensSections/OwnerTripsSections/OwnerTripCabinCard";
import { OwnerTripFooter } from "@/components/screensSections/OwnerTripsSections/OwnerTripFooter";
import {
  OwnerTripMilestonesCard,
  OwnerTripMoneyCard,
} from "@/components/screensSections/OwnerTripsSections/OwnerTripMoneyCard";
import { OwnerManageTripSkeleton } from "@/components/skeletons/OwnerSkeletons";
import { AppHeader } from "@/components/ui/AppHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen } from "@/components/ui/Screen";
import { useOwnerTripDetail } from "@/hooks/useOwnerTripDetail";
import { formatTripDate } from "@/lib/dates";

export default function OwnerTripDetailsScreen() {
  const screen = useOwnerTripDetail();
  const { t, i18n, router, tripQuery, trip, driver } = screen;

  return (
    <Screen
      contentClassName="pb-28"
      refreshing={tripQuery.isRefetching}
      onRefresh={() => tripQuery.refetch()}
      footer={<OwnerTripFooter screen={screen} />}
    >
      <AppHeader
        title={trip ? t("owner.tripHeader", { code: trip.code }) : t("owner.manageTripTitle")}
        subtitle={
          trip
            ? `${formatTripDate(trip.date, i18n.language)} · ${trip.service === "vip" ? t("owner.serviceVip") : t("owner.bookingFilterShared")}`
            : undefined
        }
      />

      {tripQuery.isLoading ? (
        <OwnerManageTripSkeleton />
      ) : !trip ? (
        <EmptyState
          icon="route"
          title={t("owner.tripUnavailable")}
          description={t("owner.tripUnavailableBody")}
          actionLabel={t("owner.tripsTitle")}
          onAction={() => router.dismissTo("/owner")}
        />
      ) : (
        <View className="px-4 gap-3">
          <TripRouteHero
            trip={trip}
            driver={driver ?? undefined}
            onDriverPress={
              trip.driverId
                ? () =>
                    router.push({ pathname: "/owner/driver/[id]", params: { id: trip.driverId! } })
                : undefined
            }
            dateText={formatTripDate(trip.date, i18n.language)}
          />

          <TripMap height={190} driver={driver ?? undefined} from={trip.from} to={trip.to} />

          <OwnerTripCabinCard screen={screen} />
          <OwnerTripMoneyCard screen={screen} />
          <OwnerTripMilestonesCard screen={screen} />
        </View>
      )}
    </Screen>
  );
}
