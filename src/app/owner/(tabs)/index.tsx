import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";

import { GradientHero, HeroTile } from "@/components/owner/GradientHero";
import { OwnerLiveTripCard } from "@/components/owner/OwnerLiveTripCard";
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
import { DatePickerSheet } from "@/components/ui/DatePickerSheet";
import { Field } from "@/components/ui/Field";
import { FilterTriggerChip } from "@/components/ui/FilterTriggerChip";
import { Icon } from "@/components/ui/Icon";
import { HeaderIcon } from "@/components/ui/HeaderIcon";
import { Ripple } from "@/components/ui/Ripple";
import { Screen } from "@/components/ui/Screen";
import { Section } from "@/components/ui/Section";
import { Skeleton } from "@/components/ui/Skeleton";
import { showToast } from "@/components/ui/Toast";
import { useDrivers } from "@/lib/queries/driversQueries";
import { useUnreadCount } from "@/lib/queries/notificationsQueries";
import { useTrips } from "@/lib/queries/tripsQueries";
import { DEMO_TODAY, formatRelativeDay } from "@/lib/dates";
import { formatNumber } from "@/lib/format";
import { colors } from "@/utils/theme";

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
    status: ["scheduled", "boarding", "on-road", "full", "needs-driver", "draft"],
  });
  const driversQuery = useDrivers();
  const { count: unread } = useUnreadCount("owner");
  const { data: trips } = tripsQuery;
  const { data: drivers } = driversQuery;

  const onDay = useMemo(
    () => (trips ?? []).filter((trip) => trip.date === day && trip.status !== "completed"),
    [trips, day],
  );

  // At-a-glance snapshot of the selected day — the owner's dashboard hero.
  const dayStats = useMemo(() => {
    const seatsSold = onDay.reduce((sum, trip) => sum + trip.seatsBooked, 0);
    const seatsCapacity = onDay.reduce((sum, trip) => sum + trip.seatsTotal, 0);
    const revenue = onDay.reduce((sum, trip) => sum + trip.seatsBooked * trip.price, 0);
    return {
      trips: onDay.length,
      seatsSold,
      seatsCapacity,
      onRoad: onDay.filter((trip) => trip.status === "on-road").length,
      needsDriver: onDay.filter((trip) => trip.status === "needs-driver").length,
      revenue,
    };
  }, [onDay]);

  const visible = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return onDay.filter((trip) => {
      if (routeFilter === "to-kabul" && !(trip.from === "Kandahar" && trip.to === "Kabul")) return false;
      if (routeFilter === "to-kandahar" && !(trip.from === "Kabul" && trip.to === "Kandahar")) return false;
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

  const liveTrip = onDay.find((trip) => trip.status === "on-road");

  const routeChipLabel =
    routeFilter === "all"
      ? t("owner.filterRoute")
      : routeFilter === "to-kabul"
        ? `${t("common.kandahar")} → ${t("common.kabul")}`
        : `${t("common.kabul")} → ${t("common.kandahar")}`;

  const kindChipLabel =
    kindFilter === "all" ? t("owner.filterKind") : t(KIND_LABEL_KEY[kindFilter]);

  const statusChipLabel =
    statusFilter === "all" ? t("owner.filterStatus") : t(STATUS_LABEL_KEY[statusFilter]);

  const anyFilterActive =
    routeFilter !== "all" || kindFilter !== "all" || statusFilter !== "all";

  return (
    <Screen
      contentClassName="pb-8"
      refreshing={tripsQuery.isRefetching || driversQuery.isRefetching}
      onRefresh={() => {
        tripsQuery.refetch();
        driversQuery.refetch();
      }}
      footer={
        <View className="items-center py-3">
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
      {/* Brand bar — identical chrome to the passenger app */}
      <View className="bg-card border-b border-border px-4 pb-3 flex-row items-center justify-between" style={{ paddingTop: 6 }}>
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
          <>
            {/* Dashboard overview — the selected day at a glance */}
            <GradientHero
              className="mt-3"
              icon="insights"
              eyebrow={t("owner.networkOverview", { day: formatRelativeDay(day, i18n.language) })}
              amount={formatNumber(dayStats.revenue)}
              unit={t("common.afn")}
              subline={t("owner.bookedRevenue")}
            >
              <View className="flex-row gap-2 mt-4">
                <HeroTile label={t("owner.statTrips")} value={dayStats.trips} />
                <HeroTile
                  label={t("owner.statSeatsSold")}
                  value={`${dayStats.seatsSold}/${dayStats.seatsCapacity}`}
                />
                <HeroTile label={t("owner.statOnRoad")} value={dayStats.onRoad} />
              </View>

              {dayStats.needsDriver > 0 ? (
                <View className="flex-row items-center gap-2 rounded-base bg-onPrimary/15 border border-card/15 px-2.5 py-2 mt-2">
                  <Icon name="error-outline" size={15} color={colors.onPrimary} />
                  <Text className="text-2xs font-semibold text-onPrimary flex-1" numberOfLines={1}>
                    {t("owner.needsDriverCount", { count: dayStats.needsDriver })}
                  </Text>
                </View>
              ) : null}
            </GradientHero>

            <Section title={t("owner.tripsTitle")}>
              {/* Filters — date, route, kind and status menus */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerClassName="gap-2 pr-4 items-center"
              >
                <FilterTriggerChip
                  icon="calendar-today"
                  label={formatRelativeDay(day, i18n.language)}
                  active
                  onPress={() => setDateSheet(true)}
                />
                <FilterTriggerChip
                  icon="alt-route"
                  label={routeChipLabel}
                  active={routeFilter !== "all"}
                  onPress={() => setRouteSheet(true)}
                />
                <FilterTriggerChip
                  icon="sell"
                  label={kindChipLabel}
                  active={kindFilter !== "all"}
                  onPress={() => setKindSheet(true)}
                />
                <FilterTriggerChip
                  icon="filter-list"
                  label={statusChipLabel}
                  active={statusFilter !== "all"}
                  onPress={() => setStatusSheet(true)}
                />
                {anyFilterActive ? (
                  <Ripple
                    onPress={() => {
                      setRouteFilter("all");
                      setKindFilter("all");
                      setStatusFilter("all");
                    }}
                    accessibilityLabel={t("common.clearAll")}
                    className="flex-row items-center gap-1.5 rounded-full border-2 border-error/40 bg-errorSoft px-3.5 py-1.5"
                  >
                    <Icon name="restart-alt" size={14} color={colors.error} />
                    <Text className="text-base-lg font-semibold text-error whitespace-nowrap">
                      {t("common.clearAll")}
                    </Text>
                  </Ripple>
                ) : null}
              </ScrollView>

              {liveTrip ? (
                <OwnerLiveTripCard
                  trip={liveTrip}
                  driver={drivers?.find((driver) => driver.id === liveTrip.driverId)}
                  onPress={() => router.push({ pathname: "/owner/trip/[id]", params: { id: liveTrip.id } })}
                  onCall={() => showToast("info", t("owner.calling"), t("owner.callDriver"))}
                />
              ) : null}

              {visible.length === 0 ? (
                <Card className="items-center py-10">
                  <Text className="text-base text-muted">{t("owner.emptyFilter")}</Text>
                </Card>
              ) : (
                visible.map((trip) => (
                  <OwnerTripCard
                    key={trip.id}
                    trip={trip}
                    driver={drivers?.find((driver) => driver.id === trip.driverId)}
                    onPress={() => router.push({ pathname: "/owner/trip/[id]", params: { id: trip.id } })}
                    onAssign={() => router.push({ pathname: "/owner/trip/[id]", params: { id: trip.id } })}
                  />
                ))
              )}
            </Section>
          </>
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
