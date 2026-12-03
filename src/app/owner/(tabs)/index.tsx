import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";

import { OwnerNextTripCard } from "@/components/owner/OwnerNextTripCard";
import { OwnerTripCard } from "@/components/owner/OwnerTripCard";
import {
  KindFilterSheet,
  RouteFilterSheet,
  StatusFilterSheet,
  type KindFilter,
  type RouteFilter,
  type StatusFilter,
} from "@/components/owner/OwnerTripFilterSheets";
import { OwnerTripsSkeleton } from "@/components/skeletons/OwnerSkeletons";
import { AppButton } from "@/components/ui/AppButton";
import { Card } from "@/components/ui/Card";
import { ClearFiltersChip } from "@/components/ui/ClearFiltersChip";
import { DatePickerSheet } from "@/components/ui/DatePickerSheet";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field } from "@/components/ui/Field";
import { FilterTriggerChip } from "@/components/ui/FilterTriggerChip";
import { Icon } from "@/components/ui/Icon";
import { HeaderIcon } from "@/components/ui/HeaderIcon";
import LazyMountView from "@/components/ui/LazyMountView";
import { Screen } from "@/components/ui/Screen";
import { Section } from "@/components/ui/Section";
import { Skeleton } from "@/components/ui/Skeleton";
import { useDrivers } from "@/lib/queries/driversQueries";
import { useUnreadCount } from "@/lib/queries/notificationsQueries";
import { useTrips } from "@/lib/queries/tripsQueries";
import { DEMO_TODAY, formatRelativeDay } from "@/lib/dates";
import { to24Hour } from "@/lib/format";

const KIND_LABEL_KEY: Record<Exclude<KindFilter, "all">, string> = {
  shared: "owner.bookingFilterShared",
  vip: "owner.bookingFilterVip",
};

const STATUS_LABEL_KEY: Record<Exclude<StatusFilter, "all">, string> = {
  "on-road": "owner.filterOnRoad",
  boarding: "owner.filterBoarding",
  scheduled: "owner.filterScheduled",
  full: "owner.filterFull",
  "needs-driver": "owner.filterNeedsDriver",
};

export default function OwnerTripsScreen() {
  const router = useRouter();
  const { t, i18n } = useTranslation();

  const [day, setDay] = useState(DEMO_TODAY);
  const [routeFilter, setRouteFilter] = useState<RouteFilter>("all");
  const [kindFilter, setKindFilter] = useState<KindFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const [dateSheet, setDateSheet] = useState(false);
  const [routeSheet, setRouteSheet] = useState(false);
  const [kindSheet, setKindSheet] = useState(false);
  const [statusSheet, setStatusSheet] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");

  const tripsQuery = useTrips({
    status: [
      "scheduled",
      "boarding",
      "on-road",
      "full",
      "needs-driver",
      "draft",
    ],
  });
  const driversQuery = useDrivers();
  const { count: unread } = useUnreadCount("owner");
  const { data: trips } = tripsQuery;
  const { data: drivers } = driversQuery;

  const onDay = useMemo(
    () =>
      (trips ?? []).filter(
        (trip) => trip.date === day && trip.status !== "completed"
      ),
    [trips, day]
  );

  // The departure leaving next, highlighted above the board — the on-road
  // car is already gone, so the soonest pending departure is the one to show.
  const upcoming = useMemo(() => {
    const ranked = [...onDay].sort((a, b) =>
      `${a.date}${to24Hour(a.departTime, a.departPeriod)}`.localeCompare(
        `${b.date}${to24Hour(b.departTime, b.departPeriod)}`
      )
    );
    return ranked.find((trip) => trip.status !== "on-road") ?? ranked[0];
  }, [onDay]);

  const visible = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return onDay.filter((trip) => {
      if (
        routeFilter === "to-kabul" &&
        !(trip.from === "Kandahar" && trip.to === "Kabul")
      )
        return false;
      if (
        routeFilter === "to-kandahar" &&
        !(trip.from === "Kabul" && trip.to === "Kandahar")
      )
        return false;
      if (kindFilter !== "all" && trip.service !== kindFilter) return false;
      if (statusFilter !== "all" && trip.status !== statusFilter) return false;

      if (!needle) return true;
      const driver = drivers?.find((item) => item.id === trip.driverId);
      return (
        trip.code.toLowerCase().includes(needle) ||
        trip.from.toLowerCase().includes(needle) ||
        trip.to.toLowerCase().includes(needle) ||
        Boolean(driver?.name.toLowerCase().includes(needle))
      );
    });
  }, [onDay, routeFilter, kindFilter, statusFilter, search, drivers]);

  const routeChipLabel =
    routeFilter === "all"
      ? t("owner.filterRoute")
      : routeFilter === "to-kabul"
      ? `${t("common.kandahar")} → ${t("common.kabul")}`
      : `${t("common.kabul")} → ${t("common.kandahar")}`;

  const kindChipLabel =
    kindFilter === "all"
      ? t("owner.filterKind")
      : t(KIND_LABEL_KEY[kindFilter]);

  const statusChipLabel =
    statusFilter === "all"
      ? t("owner.filterStatus")
      : t(STATUS_LABEL_KEY[statusFilter]);

  const anyFilterActive =
    routeFilter !== "all" || kindFilter !== "all" || statusFilter !== "all";

  const clearFilters = () => {
    setRouteFilter("all");
    setKindFilter("all");
    setStatusFilter("all");
  };

  // Everything below the highlighted next departure.
  const rest = visible.filter((trip) => trip.id !== upcoming?.id);

  const header = (
    <View
      className="bg-card border-b border-border px-4 pb-3 flex-row items-center justify-between"
      style={{ paddingTop: 6 }}
    >
      <View className="flex-row items-center gap-2.5">
        <View className="w-9 h-9 rounded-lg bg-primary items-center justify-center">
          <Icon name="route" size={20} color="#FFFFFF" />
        </View>
        <View>
          <Text className="text-lg font-bold text-text">Express Highway</Text>
          <Text className="text-2xs font-bold uppercase tracking-[1px] text-primary">
            {t("owner.agencyBadge")}
          </Text>
        </View>
      </View>
      <View className="flex-row items-center gap-1">
        <HeaderIcon
          icon="search"
          accessibilityLabel={t("owner.searchTrips")}
          onPress={() => setSearchOpen((open) => !open)}
        />
        <HeaderIcon
          icon="notifications-none"
          accessibilityLabel={t("notifications.title")}
          badge={unread > 0}
          onPress={() => router.push("/owner/notifications")}
        />
      </View>
    </View>
  );

  return (
    <Screen
      contentClassName="pb-8"
      header={header}
      floatingFooter
      refreshing={tripsQuery.isRefetching || driversQuery.isRefetching}
      onRefresh={() => {
        tripsQuery.refetch();
        driversQuery.refetch();
      }}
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
        {searchOpen ? (
          <Field
            className="mt-3"
            placeholder={t("owner.searchTrips")}
            value={search}
            onChangeText={setSearch}
            icon="search"
          />
        ) : null}

        {tripsQuery.isLoading ? (
          <>
            <Skeleton className="h-37.5 w-full rounded-[18px] mt-3" />
            <View className="mt-6">
              <OwnerTripsSkeleton />
            </View>
          </>
        ) : (
          <Section title={t("owner.tripsTitle")}>
            {/* Filters — date, route, kind and status menus */}
            <View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerClassName="gap-2 pr-4 items-center"
              >
                {anyFilterActive ? (
                  <ClearFiltersChip onPress={clearFilters} />
                ) : null}
                <FilterTriggerChip
                  label={formatRelativeDay(day, i18n.language)}
                  active
                  onPress={() => setDateSheet(true)}
                />
                <FilterTriggerChip
                  label={routeChipLabel}
                  active={routeFilter !== "all"}
                  onPress={() => setRouteSheet(true)}
                />
                <FilterTriggerChip
                  label={kindChipLabel}
                  active={kindFilter !== "all"}
                  onPress={() => setKindSheet(true)}
                />
                <FilterTriggerChip
                  label={statusChipLabel}
                  active={statusFilter !== "all"}
                  onPress={() => setStatusSheet(true)}
                />
              </ScrollView>
            </View>

            {/* The filters stay mounted; only the cards below are deferred. */}
            <LazyMountView className="gap-3">
              {/* Upcoming departure — leads the trip cards, not the filters */}
              {upcoming ? (
                <OwnerNextTripCard
                  trip={upcoming}
                  driver={drivers?.find(
                    (driver) => driver.id === upcoming.driverId
                  )}
                  onPress={() =>
                    router.push({
                      pathname: "/owner/trip/[id]",
                      params: { id: upcoming.id },
                    })
                  }
                />
              ) : null}

              {rest.length === 0 ? (
                <Card className="py-2">
                  <EmptyState
                    icon="route"
                    title={
                      (trips ?? []).length === 0
                        ? t("owner.noTripsTitle")
                        : t("owner.emptyFilter")
                    }
                    description={
                      (trips ?? []).length === 0
                        ? t("owner.noTripsBody")
                        : t("owner.emptyFilterBody")
                    }
                    actionLabel={
                      anyFilterActive
                        ? t("common.clearAll")
                        : t("owner.scheduleTripCta")
                    }
                    onAction={
                      anyFilterActive
                        ? clearFilters
                        : () => router.push("/owner/schedule")
                    }
                    position="top"
                  />
                </Card>
              ) : (
                rest.map((trip) => (
                  <OwnerTripCard
                    key={trip.id}
                    trip={trip}
                    driver={drivers?.find(
                      (driver) => driver.id === trip.driverId
                    )}
                    onPress={() =>
                      router.push({
                        pathname: "/owner/trip/[id]",
                        params: { id: trip.id },
                      })
                    }
                    onAssign={() =>
                      router.push({
                        pathname: "/owner/trip/edit/[id]",
                        params: { id: trip.id },
                      })
                    }
                  />
                ))
              )}
            </LazyMountView>
          </Section>
        )}
      </View>

      <DatePickerSheet
        visible={dateSheet}
        onClose={() => setDateSheet(false)}
        value={day}
        onChange={setDay}
      />
      <RouteFilterSheet
        visible={routeSheet}
        onClose={() => setRouteSheet(false)}
        value={routeFilter}
        onSelect={setRouteFilter}
      />
      <KindFilterSheet
        visible={kindSheet}
        onClose={() => setKindSheet(false)}
        value={kindFilter}
        onSelect={setKindFilter}
      />
      <StatusFilterSheet
        visible={statusSheet}
        onClose={() => setStatusSheet(false)}
        value={statusFilter}
        onSelect={setStatusFilter}
      />
    </Screen>
  );
}
