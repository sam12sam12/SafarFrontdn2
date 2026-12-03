import { useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { RouteTimeline } from "@/components/passenger/RouteTimeline";
import { TripMap } from "@/components/trip/TripMap";
import { CabinManifest } from "@/components/trip/CabinManifest";
import { TripRouteHero } from "@/components/trip/TripRouteHero";
import { DriverTripDetailsSkeleton } from "@/components/skeletons/DriverSkeletons";
import { AppHeader } from "@/components/ui/AppHeader";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Screen } from "@/components/ui/Screen";
import { useBookings } from "@/lib/queries/bookingsQueries";
import { useDriver } from "@/lib/queries/driversQueries";
import { useSeatMap, useTrip } from "@/lib/queries/tripsQueries";
import { corridorStops } from "@/lib/corridor";
import type { TripStatus } from "@/lib/api/types";
import { formatTripDate } from "@/lib/dates";
import { colors } from "@/utils/theme";

type StopState = "done" | "passed" | "active" | "upcoming";
type Props = { tone: "open" | "reserved"; label: string };

/**
 * A driver's view of a departure — the same screen the passenger sees (hero,
 * map, status card, milestones) with the cabin manifest in place of booking
 * actions. Nothing to buy here, so there is no bottom action bar.
 */
export default function DriverTripDetailsScreen() {
  const { t, i18n } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const tripQuery = useTrip(id);
  const seatsQuery = useSeatMap(id);
  const { data: trip } = tripQuery;
  const { data: seats, isLoading: seatsLoading } = seatsQuery;
  const { data: bookings } = useBookings("owner");
  const { data: driver } = useDriver(trip?.driverId);

  const loading = tripQuery.isLoading || seatsLoading || !trip;

  const status: TripStatus = trip?.status ?? "scheduled";
  const live = status === "on-road";
  const boarding = status === "boarding";
  const done = status === "completed";
  const arriveLabel = `${trip?.arriveTime ?? "01:15"} ${trip?.arrivePeriod ?? "PM"}`;

  const onThisTrip = (bookings ?? []).filter((booking) => booking.tripId === id);

  // Live trips walk the corridor; planned trips preview it; finished trips replay it.
  const stopStates: StopState[] = live
    ? ["done", "passed", "active", "upcoming"]
    : done
      ? ["done", "done", "done", "done"]
      : boarding
        ? ["active", "upcoming", "upcoming", "upcoming"]
        : ["upcoming", "upcoming", "upcoming", "upcoming"];

  // Stops follow the direction of this specific leg: Kandahar → Kabul or back.
  const stops = (trip ? corridorStops(trip) : []).map((stop, index) => ({
    city: t(`common.${stop.city.toLowerCase()}`),
    time: `${stop.time} ${stop.period}`,
    state: stopStates[index],
    note: index === 2 && stopStates[2] === "active" ? t("trip.stopBadge") : undefined,
  }));

  return (
    <Screen
      contentClassName="pb-8"
      refreshing={tripQuery.isRefetching || seatsQuery.isRefetching}
      onRefresh={() => {
        tripQuery.refetch();
        seatsQuery.refetch();
      }}
    >
      <AppHeader title={t("trip.title")} />

      {loading ? (
        <DriverTripDetailsSkeleton />
      ) : (
        <View className="px-4 gap-3">
          <TripRouteHero trip={trip} driver={driver ?? undefined} dateText={formatTripDate(trip.date, i18n.language)} />

          <TripMap height={190} driver={driver ?? undefined} from={trip.from} to={trip.to} />

          {live ? (
            <Card>
              <View className="flex-row items-start justify-between">
                <View>
                  <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted">
                    {t("trip.estArrival")}
                  </Text>
                  <View className="flex-row items-baseline gap-1.5 mt-1">
                    <Text className="text-3xl font-bold text-primary">{arriveLabel}</Text>
                    <Text className="text-xs text-secText">
                      {t("trip.timeLeft", { time: "2h 15m" })}
                    </Text>
                  </View>
                </View>
                <View className="items-end gap-1">
                  <View className="flex-row items-center gap-1">
                    <Icon name="speed" size={14} color={colors.secText} />
                    <Text className="text-sm font-semibold text-secText">85 km/h</Text>
                  </View>
                  <View className="flex-row items-center gap-1">
                    <Icon name="wifi" size={14} color={colors.secText} />
                    <Text className="text-xs text-secText">{t("trip.liveCorridor")}</Text>
                  </View>
                </View>
              </View>

              <View className="flex-row items-center justify-between mt-3 rounded-base bg-primarySoft/60 border border-secBorder px-3 py-2.5">
                <View className="flex-row items-center gap-1.5 flex-1">
                  <Icon name="local-cafe" size={15} color={colors.secText} />
                  <Text className="text-xs text-secText">
                    {t("trip.currentStop")}{" "}
                    <Text className="font-semibold text-text">{t("trip.stopName")}</Text>
                  </Text>
                </View>
                <Text className="text-xs font-bold text-primary">
                  {t("trip.minLeft", { count: 12 })}
                </Text>
              </View>
            </Card>
          ) : boarding ? (
            <Card className="flex-row items-center gap-3 border-success/40 bg-successSoft">
              <View className="w-10 h-10 rounded-full bg-card items-center justify-center">
                <Icon name="sensor-occupied" size={20} color={colors.success} />
              </View>
              <View className="flex-1">
                <Text className="text-base-lg font-bold text-text">{t("trip.boardingNow")}</Text>
                <Text className="text-sm text-secText mt-0.5" numberOfLines={1}>
                  {t("trip.boardAt", { point: trip.boardingPoint })}
                </Text>
              </View>
            </Card>
          ) : done ? (
            <Card className="flex-row items-center gap-3">
              <View className="w-10 h-10 rounded-full bg-disable items-center justify-center">
                <Icon name="check" size={20} color={colors.secText} />
              </View>
              <View className="flex-1">
                <Text className="text-base-lg font-bold text-text">{t("trip.completed")}</Text>
                <Text className="text-sm text-secText mt-0.5">
                  {t("trip.arrivedAt", { time: arriveLabel })}
                </Text>
              </View>
            </Card>
          ) : (
            <Card className="flex-row items-center gap-3 py-3.5">
              <View className="w-10 h-10 rounded-full bg-primarySoft items-center justify-center">
                <Icon name="airline-seat-recline-normal" size={20} color={colors.primary} />
              </View>
              <View className="flex-1">
                <Text className="text-2xs font-bold uppercase tracking-[0.9px] text-muted">
                  {t("driver.passengersLabel")}
                </Text>
                <Text className="text-base-lg font-bold text-text mt-0.5">
                  {t("driver.bookedOf", { booked: trip.seatsBooked, total: trip.seatsTotal })}
                </Text>
              </View>
              <View className="items-end">
                <Text className="text-sm font-bold text-text">{trip.gate ?? "3"}</Text>
                <Text className="text-2xs text-secText mt-0.5">{t("driver.boarding")}</Text>
              </View>
            </Card>
          )}

          <Card>
            <View className="flex-row items-center justify-between gap-2">
              <View className="flex-1">
                <Text className="text-lg font-bold text-text">{t("owner.seatsHeading")}</Text>
              </View>
              <Badge
                label={t("driver.bookedOf", {
                  booked: trip.seatsBooked,
                  total: trip.seatsTotal,
                })}
                tone="blue"
                icon="groups"
                compact
              />
            </View>

            <CabinManifest
              seats={seats ?? []}
              bookings={onThisTrip}
              driverName={driver?.name}
            />

            <View className="flex-row items-center justify-around rounded-full bg-elevated border border-secBorder py-2">
              <Legend tone="open" label={t("owner.seatOpenShort")} />
              <Legend tone="reserved" label={t("seats.reserved")} />
            </View>
          </Card>

          <Card>
            <View className="flex-row items-center justify-between mb-1">
              <Text className="text-lg font-bold text-text">{t("trip.milestones")}</Text>
              <Text className="text-sm font-semibold text-primary">
                {live ? t("trip.liveLog") : done ? t("trip.completed") : t("trip.scheduled")}
              </Text>
            </View>
            <RouteTimeline stops={stops} />
          </Card>
        </View>
      )}
    </Screen>
  );
}

function Legend({ tone, label }: Props) {
  return (
    <View className="flex-row items-center gap-1.5">
      <View
        className={
          tone === "open"
            ? "w-2.5 h-2.5 rounded-[2px] bg-card border border-border"
            : "w-2.5 h-2.5 rounded-[2px] bg-disable border border-secBorder"
        }
      />
      <Text className="text-2xs font-semibold text-secText">{label}</Text>
    </View>
  );
}
