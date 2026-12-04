import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { OwnerNextTripCard } from "@/components/owner/OwnerNextTripCard";
import { OwnerTripsFilters } from "@/components/screensSections/OwnerTripsSections/OwnerTripsFilters";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field } from "@/components/ui/Field";
import { Section } from "@/components/ui/Section";
import type { useOwnerTripsBoard } from "@/hooks/useOwnerTripsBoard";

type Board = ReturnType<typeof useOwnerTripsBoard>;

/** Search, the section title, the filter row and the highlighted next
 * departure — everything that scrolls above the day's list. */
export function OwnerTripsListHeader({ board }: { board: Board }) {
  const router = useRouter();
  const { t } = useTranslation();
  const { upcoming } = board;

  return (
    <>
      {board.searchOpen ? (
        <Field
          className="mt-3"
          placeholder={t("owner.searchTrips")}
          value={board.search}
          onChangeText={board.setSearch}
          icon="search"
        />
      ) : null}

      <Section title={t("owner.tripsTitle")}>
        <OwnerTripsFilters board={board} />
      </Section>

      {upcoming ? (
        <View className="mt-3">
          <OwnerNextTripCard
            trip={upcoming}
            driver={board.driverOf(upcoming.driverId)}
            onPress={() =>
              router.push({ pathname: "/owner/trip/[id]", params: { id: upcoming.id } })
            }
          />
        </View>
      ) : null}
    </>
  );
}

export function OwnerTripsEmptyCard({ board }: { board: Board }) {
  const router = useRouter();
  const { t, tripCount, anyFilterActive, clearFilters } = board;

  return (
    <Card className="py-2">
      <EmptyState
        icon="route"
        title={tripCount === 0 ? t("owner.noTripsTitle") : t("owner.emptyFilter")}
        description={tripCount === 0 ? t("owner.noTripsBody") : t("owner.emptyFilterBody")}
        actionLabel={anyFilterActive ? t("common.clearAll") : t("owner.scheduleTripCta")}
        onAction={anyFilterActive ? clearFilters : () => router.push("/owner/schedule")}
        position="top"
      />
    </Card>
  );
}
