import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { OwnerTripsFilters } from "@/components/screensSections/OwnerTripsSections/OwnerTripsFilters";
import { OwnerTripsHeader } from "@/components/screensSections/OwnerTripsSections/OwnerTripsHeader";
import { OwnerTripsList } from "@/components/screensSections/OwnerTripsSections/OwnerTripsList";
import { OwnerTripsSheets } from "@/components/screensSections/OwnerTripsSections/OwnerTripsSheets";
import { OwnerTripsSkeleton } from "@/components/skeletons/OwnerSkeletons";
import { AppButton } from "@/components/ui/AppButton";
import { Field } from "@/components/ui/Field";
import { Screen } from "@/components/ui/Screen";
import { Section } from "@/components/ui/Section";
import { Skeleton } from "@/components/ui/Skeleton";
import { useOwnerTripsBoard } from "@/hooks/useOwnerTripsBoard";

export default function OwnerTripsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const board = useOwnerTripsBoard();

  return (
    <Screen
      contentClassName="pb-8"
      header={<OwnerTripsHeader board={board} />}
      floatingFooter
      refreshing={board.refreshing}
      onRefresh={board.refresh}
      footer={
        <View className="items-end px-4 py-3">
          <AppButton
            label={t("owner.scheduleTripCta")}
            onPress={() => router.push("/owner/schedule")}
            pill
            icon="add"
            iconPosition="left"
          />
        </View>
      }
    >
      <View className="px-4">
        {board.searchOpen ? (
          <Field
            className="mt-3"
            placeholder={t("owner.searchTrips")}
            value={board.search}
            onChangeText={board.setSearch}
            icon="search"
          />
        ) : null}

        {board.tripsQuery.isLoading ? (
          <>
            <Skeleton className="h-37.5 w-full rounded-[18px] mt-3" />
            <View className="mt-6">
              <OwnerTripsSkeleton />
            </View>
          </>
        ) : (
          <Section title={t("owner.tripsTitle")}>
            <OwnerTripsFilters board={board} />
            {/* The filters stay mounted; only the cards below are deferred. */}
            <OwnerTripsList board={board} />
          </Section>
        )}
      </View>

      <OwnerTripsSheets board={board} />
    </Screen>
  );
}
