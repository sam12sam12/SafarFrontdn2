import { useTranslation } from "react-i18next";

import { AddPassengerSheet } from "@/components/screensSections/SavedPassengersSections/AddPassengerSheet";
import { SavedPassengerCard } from "@/components/screensSections/SavedPassengersSections/SavedPassengerCard";
import { TripListSkeleton } from "@/components/skeletons/PassengerSkeletons";
import { AppButton } from "@/components/ui/AppButton";
import { AppHeader } from "@/components/ui/AppHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen } from "@/components/ui/Screen";
import { ScreenList } from "@/components/ui/ScreenList";
import { useSavedPassengers } from "@/hooks/useSavedPassengers";
import type { SavedPassenger } from "@/lib/api/types";

export default function SavedPassengersScreen() {
  const { t } = useTranslation();
  const screen = useSavedPassengers();
  const { passengers, isLoading, passengersQuery, setAddOpen } = screen;

  if (isLoading) {
    return (
      <Screen contentClassName="pb-8">
        <AppHeader title={t("savedPassengers.title")} subtitle={t("savedPassengers.subtitle")} />
        <TripListSkeleton rows={3} />
      </Screen>
    );
  }

  return (
    <>
      <ScreenList<SavedPassenger>
        header={
          <AppHeader
            title={t("savedPassengers.title")}
            subtitle={t("savedPassengers.subtitle")}
          />
        }
        data={passengers}
        keyExtractor={(passenger) => passenger.id}
        itemGap={12}
        contentContainerClassName="px-4 pb-8 pt-1"
        empty={
          <EmptyState
            icon="group"
            title={t("savedPassengers.empty")}
            description={t("savedPassengers.emptySub")}
          />
        }
        listFooter={
          <AppButton
            label={t("savedPassengers.add")}
            icon="person-add"
            iconPosition="left"
            variant="secondary"
            onPress={() => setAddOpen(true)}
            className={passengers.length > 0 ? "mt-3" : undefined}
          />
        }
        renderItem={({ item }) => (
          <SavedPassengerCard passenger={item} onRemove={() => screen.remove(item.id)} />
        )}
        refreshing={passengersQuery.isRefetching}
        onRefresh={passengersQuery.refetch}
      />

      <AddPassengerSheet screen={screen} />
    </>
  );
}
