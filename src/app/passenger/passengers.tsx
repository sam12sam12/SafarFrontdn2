import { View } from "react-native";

import { AddPassengerSheet } from "@/components/screensSections/SavedPassengersSections/AddPassengerSheet";
import { SavedPassengerCard } from "@/components/screensSections/SavedPassengersSections/SavedPassengerCard";
import { TripListSkeleton } from "@/components/skeletons/PassengerSkeletons";
import { AppButton } from "@/components/ui/AppButton";
import { AppHeader } from "@/components/ui/AppHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen } from "@/components/ui/Screen";
import { useSavedPassengers } from "@/hooks/useSavedPassengers";

export default function SavedPassengersScreen() {
  const screen = useSavedPassengers();
  const { t, passengers, isLoading, passengersQuery, setAddOpen } = screen;

  return (
    <Screen
      contentClassName="pb-8"
      refreshing={passengersQuery.isRefetching}
      onRefresh={passengersQuery.refetch}
    >
      <AppHeader title={t("savedPassengers.title")} subtitle={t("savedPassengers.subtitle")} />

      {isLoading ? (
        <TripListSkeleton rows={3} />
      ) : (
        <View className="px-4 gap-3">
          {passengers.length === 0 ? (
            <EmptyState
              icon="group"
              title={t("savedPassengers.empty")}
              description={t("savedPassengers.emptySub")}
            />
          ) : (
            passengers.map((passenger) => (
              <SavedPassengerCard
                key={passenger.id}
                passenger={passenger}
                onRemove={() => screen.remove(passenger.id)}
              />
            ))
          )}

          <AppButton
            label={t("savedPassengers.add")}
            icon="person-add"
            iconPosition="left"
            variant="secondary"
            onPress={() => setAddOpen(true)}
          />
        </View>
      )}

      <AddPassengerSheet screen={screen} />
    </Screen>
  );
}
