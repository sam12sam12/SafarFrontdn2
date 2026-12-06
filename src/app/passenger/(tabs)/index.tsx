import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

import { SearchTripCard } from "@/components/passenger/SearchTripCard";
import { PassengerHomeHeader } from "@/components/screensSections/PassengerHomeSections/PassengerHomeHeader";
import {
  PassengerHomeEmpty,
  PassengerHomeListFooter,
  PassengerHomeListHeader,
} from "@/components/screensSections/PassengerHomeSections/PassengerHomeListChrome";
import { PassengerSearchSheets } from "@/components/screensSections/PassengerHomeSections/PassengerSearchSheets";
import { HomeSkeleton } from "@/components/skeletons/PassengerSkeletons";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen } from "@/components/ui/Screen";
import { ScreenList } from "@/components/ui/ScreenList";
import { usePassengerSearch } from "@/hooks/usePassengerSearch";
import type { Trip } from "@/lib/api/types";

export default function PassengerHomeScreen() {
  const params = useLocalSearchParams<{ from?: string; to?: string; date?: string }>();
  const paramsKey = `${params.from ?? ""}|${params.to ?? ""}|${params.date ?? ""}`;

  // A "book again" link remounts the search so its filters can be seeded from
  // the link without copying router params into state after mount.
  return <PassengerHome key={paramsKey} />;
}

function PassengerHome() {
  const router = useRouter();
  const { t } = useTranslation();
  const search = usePassengerSearch();

  if (search.tripsQuery.isError && !search.tripsQuery.data) {
    return (
      <Screen header={<PassengerHomeHeader />} contentClassName="px-4">
        <EmptyState
          icon="cloud-off"
          title={t("common.loadFailedTitle")}
          description={t("common.loadFailedBody")}
          actionLabel={t("common.retry")}
          onAction={() => search.tripsQuery.refetch()}
          position="top"
        />
      </Screen>
    );
  }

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
        scrollKey={JSON.stringify({
          route: search.filters.route,
          service: search.filters.service,
          seats: search.filters.seats,
          when: search.filters.when,
          sort: search.filters.sort,
        })}
        header={<PassengerHomeHeader />}
        data={search.results}
        keyExtractor={(trip) => trip.id}
        itemGap={12}
        contentContainerClassName="px-4 pb-8"
        listHeader={<PassengerHomeListHeader search={search} />}
        listFooter={<PassengerHomeListFooter />}
        empty={<PassengerHomeEmpty search={search} />}
        renderItem={({ item }) => (
          <SearchTripCard
            trip={item}
            seatsAvailable={Math.max(item.seatsTotal - item.seatsBooked, 0)}
            onOpen={() =>
              router.push({ pathname: "/passenger/trip/[id]", params: { id: item.id } })
            }
            onSelect={() =>
              router.push({
                pathname: "/passenger/seats/[id]",
                params: {
                  id: item.id,
                  ...(search.filters.seats !== null
                    ? { seats: String(search.filters.seats) }
                    : {}),
                },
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
