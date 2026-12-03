import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { DriverHeroCard, DriverScheduleCard } from "@/components/driver/DriverTripCards";
import { DriverTripsSkeleton } from "@/components/skeletons/DriverSkeletons";
import { AppHeader } from "@/components/ui/AppHeader";
import { Card } from "@/components/ui/Card";
import { HeaderIcon } from "@/components/ui/HeaderIcon";
import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import { Screen } from "@/components/ui/Screen";
import type { Trip } from "@/lib/api/types";
import { useDriver } from "@/lib/queries/driversQueries";
import { useUnreadCount } from "@/lib/queries/notificationsQueries";
import { useTrips } from "@/lib/queries/tripsQueries";
import { cn } from "@/utils/cn";
import { colors } from "@/utils/theme";
import { addDaysISO, DEMO_TODAY } from "@/lib/dates";

import { DRIVER_ID } from "@/lib/driverSession";

type TabKey = "upcoming" | "completed" | "cancelled";

/** Seed trips run about a week out from "today" — same window, now relative
 * to the real device date instead of a fixed calendar day. */
const UPCOMING_WINDOW_END = addDaysISO(DEMO_TODAY, 6);

export default function DriverTripsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const [tab, setTab] = useState<TabKey>("upcoming");

  const driverQuery = useDriver(DRIVER_ID);
  const tripsQuery = useTrips();
  const { data: driver } = driverQuery;
  const { data: trips, isLoading } = tripsQuery;
  const { count: unread } = useUnreadCount("driver");

  // The roster id comes from the driver's own record, not the portal switch:
  // every departure is matched against the id the API assigned this account.
  const mine = useMemo(
    () => (trips ?? []).filter((trip) => trip.driverId === driver?.id),
    [trips, driver],
  );

  const nextTrip = useMemo(() => {
    // The car leaving next is today's or a later one — a departure that already
    // left is never "next" — and one already boarding leads the day.
    const active = mine
      .filter((trip) => trip.status !== "completed")
      .sort(sortByDeparture);
    const ahead = active.filter((trip) => trip.date >= DEMO_TODAY);
    const pool = ahead.length > 0 ? ahead : active;
    return pool.find((trip) => trip.status === "boarding") ?? pool[0];
  }, [mine]);

  const upcoming = useMemo(
    () =>
      mine
        .filter(
          (trip) =>
            trip.id !== nextTrip?.id &&
            trip.status !== "completed" &&
            trip.date <= UPCOMING_WINDOW_END,
        )
        .sort(sortByDeparture),
    [mine, nextTrip],
  );

  const completed = useMemo(
    () => mine.filter((trip) => trip.status === "completed"),
    [mine],
  );

  const openTrip = (trip: Trip) =>
    router.push({ pathname: "/driver/trip/[id]", params: { id: trip.id } });

  const tabs: { key: TabKey; label: string; count?: number }[] = [
    {
      key: "upcoming",
      label: t("driver.tabs.upcoming", { count: upcoming.length }),
      count: upcoming.length,
    },
    { key: "completed", label: t("driver.tabs.completed") },
    { key: "cancelled", label: t("driver.tabs.cancelled") },
  ];

  const visible =
    tab === "upcoming" ? upcoming : tab === "completed" ? completed : [];

  const header = (
    <AppHeader
      title={t("driver.nav.trips")}
      showBack={false}
      right={
        <HeaderIcon
          icon="notifications-none"
          accessibilityLabel={t("notifications.title")}
          badge={unread > 0}
          onPress={() => router.push("/driver/notifications")}
        />
      }
    />
  );

  return (
    <Screen
      contentClassName="pb-8"
      header={header}
      refreshing={tripsQuery.isRefetching || driverQuery.isRefetching}
      onRefresh={() => {
        tripsQuery.refetch();
        driverQuery.refetch();
      }}
    >
      {isLoading || !driver ? (
        <DriverTripsSkeleton />
      ) : (
        <View className="px-4">
          {/* Upcoming / completed / cancelled — the only chrome above the list */}
          <View className="flex-row items-center bg-disable rounded-full p-1">
            {tabs.map((item) => {
              const active = tab === item.key;
              return (
                <Ripple
                  key={item.key}
                  onPress={() => setTab(item.key)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={item.label}
                  className={cn(
                    "flex-1 rounded-full py-1.5 items-center justify-center",
                    active && "bg-card shadow-sm shadow-shadowColor",
                  )}
                >
                  <Text
                    className={cn(
                      "text-sm font-semibold",
                      active ? "text-primary" : "text-secText",
                    )}
                    numberOfLines={1}
                  >
                    {item.label}
                  </Text>
                </Ripple>
              );
            })}
          </View>

          {/* Next departure — leads the trip cards, not the tabs */}
          {tab === "upcoming" && nextTrip ? (
            <View className="mt-3">
              <DriverHeroCard trip={nextTrip} driver={driver} onPress={() => openTrip(nextTrip)} />
            </View>
          ) : null}

          <View className="gap-3 mt-3">
            {visible.length === 0 ? (
              <Card className="items-center py-8">
                <View className="w-11 h-11 rounded-full bg-primarySoft items-center justify-center">
                  <Icon name="event-busy" size={22} color={colors.primary} />
                </View>
                <Text className="text-base-lg font-bold text-text mt-3">
                  {t("driver.noTrips")}
                </Text>
                <Text className="text-sm text-muted text-center mt-1">
                  {t("driver.noTripsSub")}
                </Text>
              </Card>
            ) : (
              visible.map((trip) => (
                <DriverScheduleCard
                  key={trip.id}
                  trip={trip}
                  driver={driver}
                  onPress={() => openTrip(trip)}
                />
              ))
            )}
          </View>
        </View>
      )}
    </Screen>
  );
}

function sortByDeparture(a: Trip, b: Trip) {
  return (
    a.date.localeCompare(b.date) ||
    a.departTime.localeCompare(b.departTime) ||
    a.code.localeCompare(b.code)
  );
}
