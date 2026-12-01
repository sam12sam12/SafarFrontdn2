import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { AppHeader } from "@/components/ui/AppHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field } from "@/components/ui/Field";
import { FilterChips } from "@/components/ui/FilterChips";
import { Screen } from "@/components/ui/Screen";
import { DriverRow } from "@/components/owner/DriverRow";
import { OwnerDriversSkeleton } from "@/components/skeletons/OwnerSkeletons";
import { DEMO_TODAY } from "@/lib/dates";
import { useDrivers } from "@/lib/queries/driversQueries";
import { useTrips } from "@/lib/queries/tripsQueries";

export default function OwnerDriversScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const driversQuery = useDrivers();
  const tripsQuery = useTrips();
  const { data: drivers } = driversQuery;
  const { data: trips } = tripsQuery;

  const counts = useMemo(() => {
    const all = drivers ?? [];
    return {
      all: all.length,
      onRoad: all.filter((driver) => driver.status === "on-road").length,
      tripToday: all.filter((driver) => driver.status === "trip-today").length,
      free: all.filter((driver) => driver.status === "free").length,
      rest: all.filter((driver) => driver.status === "rest").length,
      cars: new Set(all.map((driver) => driver.plate).filter((plate) => plate !== "—")).size,
    };
  }, [drivers]);

  const FILTERS = [
    { label: `${t("owner.filterAll")} · ${counts.all}`, value: "all" },
    { label: `${t("owner.countOnRoad")} · ${counts.onRoad}`, value: "on-road" },
    { label: `${t("owner.countTripToday")} · ${counts.tripToday}`, value: "trip-today" },
    { label: `${t("owner.countFree")} · ${counts.free}`, value: "free" },
    { label: `${t("owner.countRest")} · ${counts.rest}`, value: "rest" },
  ];

  const visible = useMemo(
    () =>
      (drivers ?? []).filter((driver) => {
        if (filter !== "all" && driver.status !== filter) return false;
        if (!search.trim()) return true;
        const needle = search.trim().toLowerCase();
        return (
          driver.name.toLowerCase().includes(needle) ||
          driver.plate.toLowerCase().includes(needle)
        );
      }),
    [drivers, filter, search],
  );

  // A driver's live/next departure today — powers the "See trip" shortcut.
  const tripFor = (driverId: string) =>
    (trips ?? [])
      .filter(
        (trip) =>
          trip.driverId === driverId &&
          trip.date <= DEMO_TODAY &&
          trip.status !== "completed" &&
          trip.status !== "draft",
      )
      .sort((a, b) => `${a.date}${a.departTime}`.localeCompare(`${b.date}${b.departTime}`))[0];

  const header = (
    <AppHeader
      title={t("owner.driversTitle")}
      subtitle={t("owner.driversSubtitle")}
      showBack={false}
    />
  );

  if (driversQuery.isLoading) {
    return (
      <Screen contentClassName="pb-8">
        {header}
        <OwnerDriversSkeleton />
      </Screen>
    );
  }

  return (
    <Screen
      contentClassName="pb-8"
      floatingFooter
      refreshing={driversQuery.isRefetching || tripsQuery.isRefetching}
      onRefresh={() => {
        driversQuery.refetch();
        tripsQuery.refetch();
      }}
      footer={
        <View className="items-end px-4 py-3">
          <AppButton
            label={t("owner.addDriverCta")}
            onPress={() => router.push("/owner/add-driver")}
            size="sm"
            pill
            icon="add"
            iconPosition="left"
          />
        </View>
      }
    >
      {header}

      <View className="px-4">
        <Field
          className="mt-3"
          placeholder={t("owner.searchDriver")}
          value={search}
          onChangeText={setSearch}
          icon="search"
        />

        <View className="mt-3">
          <FilterChips options={FILTERS} value={filter} onChange={setFilter} />
        </View>

        <View className="gap-3 mt-3 pb-2">
          {visible.length === 0 ? (
            <EmptyState
              icon="person-search"
              title={
                (drivers ?? []).length === 0
                  ? t("owner.noDriversTitle")
                  : t("owner.noDriversFound")
              }
              description={
                (drivers ?? []).length === 0
                  ? t("owner.noDriversBody")
                  : t("owner.noDriversFoundBody")
              }
              actionLabel={filter !== "all" || search ? t("common.clearAll") : undefined}
              onAction={
                filter !== "all" || search
                  ? () => {
                      setFilter("all");
                      setSearch("");
                    }
                  : undefined
              }
              position="top"
            />
          ) : null}

          {visible.map((driver) => {
            const trip = tripFor(driver.id);
            return (
              <DriverRow
                key={driver.id}
                driver={driver}
                trip={trip}
                onPress={() =>
                  router.push({ pathname: "/owner/driver/[id]", params: { id: driver.id } })
                }
                onOpenTrip={
                  trip
                    ? () =>
                        router.push({
                          pathname: "/owner/trip/[id]",
                          params: { id: trip.id },
                        })
                    : undefined
                }
              />
            );
          })}
        </View>
      </View>
    </Screen>
  );
}
