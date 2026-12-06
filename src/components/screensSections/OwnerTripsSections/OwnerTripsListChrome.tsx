import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { OwnerAttentionCard } from "@/components/owner/OwnerAttentionCard";
import { OwnerNextTripCard } from "@/components/owner/OwnerNextTripCard";
import { OwnerTripsFilters } from "@/components/screensSections/OwnerTripsSections/OwnerTripsFilters";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field } from "@/components/ui/Field";
import { Section } from "@/components/ui/Section";
import type { useOwnerTripsBoard } from "@/hooks/useOwnerTripsBoard";

type Board = ReturnType<typeof useOwnerTripsBoard>;

/** The search field, the "Trips" title and the filter row — pinned under the
 * brand bar, so the board's controls never scroll away with the cards. */
export function OwnerTripsFiltersHeader({ board }: { board: Board }) {
  const { t } = useTranslation();

  return (
    <View className="px-4">
      {board.searchOpen ? (
        <Field
          className="mt-2"
          placeholder={t("owner.searchTrips")}
          value={board.search}
          onChangeText={board.setSearch}
          icon="search"
        />
      ) : null}

      <Section title={t("owner.tripsTitle")} className="mt-2">
        <OwnerTripsFilters board={board} />
      </Section>
    </View>
  );
}

/** The highlighted next departure — content, so it scrolls with the cards. */
export function OwnerTripsListHeader({ board }: { board: Board }) {
  const router = useRouter();
  const { upcoming } = board;

  return (
    <View className="mt-3 mb-3">
      <OwnerAttentionCard
        pendingCount={board.pendingCount}
        pendingAmount={board.pendingAmount}
        cashDue={board.cashDue}
        needsDriverCount={board.needsDriverCount}
      />
      {!upcoming ? null : (
      <OwnerNextTripCard
        trip={upcoming}
        driver={board.driverOf(upcoming.driverId)}
        		  onPress={() => router.push({ pathname: "/owner/trip/[id]", params: { id: upcoming.id } })}
		/>
      )}
	  </View>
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
