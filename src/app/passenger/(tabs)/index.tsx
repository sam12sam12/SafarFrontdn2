import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

import { SearchTripCard } from "@/components/passenger/SearchTripCard";
import { PassengerHomeHeader } from "@/components/screensSections/PassengerHomeSections/PassengerHomeHeader";
import {
  PassengerHomeFiltersHeader,
  PassengerHomeListFooter,
  PassengerHomeListHeader,
} from "@/components/screensSections/PassengerHomeSections/PassengerHomeListChrome";
import { PassengerSearchSheets } from "@/components/screensSections/PassengerHomeSections/PassengerSearchSheets";
import { HomeSkeleton } from "@/components/skeletons/PassengerSkeletons";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen } from "@/components/ui/Screen";
import { ScreenList } from "@/components/ui/ScreenList";
import { usePassengerSearch } from "@/hooks/usePassengerSearch";
import type { Trip } from "@/lib/api/types";

export default function PassengerHomeScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const search = usePassengerSearch();

  if (search.tripsQuery.isLoading && !search.tripsQuery.data) {
    return (
      <Screen header={<PassengerHomeHeader />}>
        <HomeSkeleton />
      </Screen>
    );
  }

  return (
    <>
      <ScreenList<Trip>
        header={
          <>
            <PassengerHomeHeader />
            <PassengerHomeFiltersHeader search={search} />
          </>
        }
        data={search.results}
        keyExtractor={(trip) => trip.id}
        itemGap={12}
        contentContainerClassName="px-4 pb-8"
        listHeader={<PassengerHomeListHeader />}
        listFooter={<PassengerHomeListFooter />}
        empty={
          <Card className="py-2">
            <EmptyState
              icon="search-off"
              title={t("search.emptyTitle")}
              description={t("search.emptyMessage")}
            />
          </Card>
        }
        renderItem={({ item }) => (
          <SearchTripCard
            trip={item}
            driver={search.drivers?.find((driver) => driver.id === item.driverId)}
            seatsAvailable={Math.max(item.seatsTotal - item.seatsBooked, 0)}
            onOpen={() =>
              router.push({ pathname: "/passenger/trip/[id]", params: { id: item.id } })
            }
            onSelect={() =>
              router.push({
                pathname: "/passenger/seats/[id]",
                params: { id: item.id, seats: String(search.filters.seats) },
              })
            }
          />
        )}
        refreshing={search.refreshing}
        onRefresh={search.refresh}
      />

      <PassengerSearchSheets search={search} />
    </>
  );
}
