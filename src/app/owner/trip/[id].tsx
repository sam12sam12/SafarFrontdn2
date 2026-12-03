import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { RouteTimeline } from "@/components/passenger/RouteTimeline";
import { CabinManifest } from "@/components/trip/CabinManifest";
import { TripMap } from "@/components/trip/TripMap";
import { TripRouteHero } from "@/components/trip/TripRouteHero";
import { OwnerManageTripSkeleton } from "@/components/skeletons/OwnerSkeletons";
import { AppButton } from "@/components/ui/AppButton";
import { AppHeader } from "@/components/ui/AppHeader";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { DetailRow } from "@/components/ui/DetailRow";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen } from "@/components/ui/Screen";
import { corridorStops } from "@/lib/corridor";
import type { TripStatus } from "@/lib/api/types";
import { useBookings } from "@/lib/queries/bookingsQueries";
import { useDriver } from "@/lib/queries/driversQueries";
import { useSeatMap, useTrip } from "@/lib/queries/tripsQueries";
import { formatTripDate } from "@/lib/dates";
import { cn } from "@/utils/cn";

type StopState = "done" | "passed" | "active" | "upcoming";

function SeatLegend({ tone, label }: { tone: string; label: string }) {
  return (
    <View className="flex-row items-center gap-1">
      <View className={cn("w-2.5 h-2.5 rounded-[2px]", tone)} />
      <Text className="text-2xs font-semibold text-secText">{label}</Text>
    </View>
  );
}

export default function OwnerTripDetailsScreen() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const tripQuery = useTrip(id);
  const { data: trip } = tripQuery;
  const { data: seats } = useSeatMap(id);
  const { data: driver } = useDriver(trip?.driverId);
  const { data: bookings } = useBookings("owner");

  const tripBookings = (bookings ?? []).filter(
    (booking) => booking.tripId === id && booking.status !== "cancelled",
  );
  const booked = tripBookings.reduce((sum, booking) => sum + booking.amount, 0);
  const paid = tripBookings
    .filter((booking) => booking.paymentStatus === "paid")
    .reduce((sum, booking) => sum + booking.amount, 0);
  const bookedSeats = (seats ?? []).filter((seat) => seat.status !== "available").length;
  const freeSeats = Math.max(0, (trip?.seatsTotal ?? 0) - bookedSeats);
  const allSold = booked + freeSeats * (trip?.price ?? 0);

  const openEdit = () =>
    router.push({ pathname: "/owner/trip/edit/[id]", params: { id: id ?? "" } });

  const status: TripStatus = trip?.status ?? "scheduled";
  const live = status === "on-road";
  const boarding = status === "boarding";
  const done = status === "completed";

  const stopStates: StopState[] = live
    ? ["done", "passed", "active", "upcoming"]
    : done
      ? ["done", "done", "done", "done"]
      : boarding
        ? ["active", "upcoming", "upcoming", "upcoming"]
        : ["upcoming", "upcoming", "upcoming", "upcoming"];

  const stops = (trip ? corridorStops(trip) : []).map((stop, index) => ({
    city: t(`common.${stop.city.toLowerCase()}`),
    time: `${stop.time} ${stop.period}`,
    state: stopStates[index],
    note: index === 2 && stopStates[2] === "active" ? t("trip.stopBadge") : undefined,
  }));

  const footer = trip ? (
    <View className="absolute left-0 right-0 bottom-0 bg-card border-t border-border px-4 py-3 flex-row items-center justify-between">
      <View className="flex-1 pr-3">
        <Text className="text-base-lg font-bold text-text">
          {t("owner.seatsBookedOf", { booked: bookedSeats, total: trip.seatsTotal })}
        </Text>
        <Text className="text-xs font-semibold text-secText mt-0.5" numberOfLines={1}>
          {`${booked.toLocaleString("en-US")} ${t("common.afn")} · ${t("owner.bookedSoFar")}`}
        </Text>
      </View>
      <AppButton
        label={t("owner.manageTripTitle")}
        icon="tune"
        iconPosition="left"
        className="min-w-37.5"
        onPress={openEdit}
      />
    </View>
  ) : null;

  return (
    <Screen
      contentClassName="pb-28"
      refreshing={tripQuery.isRefetching}
      onRefresh={() => tripQuery.refetch()}
      footer={footer}
    >
      <AppHeader
        title={trip ? t("owner.tripHeader", { code: trip.code }) : t("owner.manageTripTitle")}
        subtitle={
          trip
            ? `${formatTripDate(trip.date, i18n.language)} · ${trip.service === "vip" ? t("owner.serviceVip") : t("owner.bookingFilterShared")}`
            : undefined
        }
      />

      {tripQuery.isLoading ? (
        <OwnerManageTripSkeleton />
      ) : !trip ? (
        <EmptyState
          icon="route"
          title={t("owner.tripUnavailable")}
          description={t("owner.tripUnavailableBody")}
          actionLabel={t("owner.tripsTitle")}
          onAction={() => router.replace("/owner")}
        />
      ) : (
        <View className="px-4 gap-3">
          <TripRouteHero
            trip={trip}
            driver={driver ?? undefined}
            onDriverPress={
              trip.driverId
                ? () => router.push({ pathname: "/owner/driver/[id]", params: { id: trip.driverId! } })
                : undefined
            }
            dateText={formatTripDate(trip.date, i18n.language)}
          />

          <TripMap height={190} driver={driver ?? undefined} from={trip.from} to={trip.to} />

          {/* Same top-view cabin as the passenger seat screen — who is on board */}
          <Card className="p-4">
            <View className="flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-lg font-bold text-text">{t("owner.seatsHeading")}</Text>
                <Text className="text-xs text-secText mt-0.5">{t("owner.tapSeat")}</Text>
              </View>
              <Badge
                label={t("owner.seatsBookedOf", {
                  booked: bookedSeats,
                  total: trip.seatsTotal,
                })}
                tone="blue"
                icon="groups"
                compact
              />
            </View>

            <CabinManifest
              seats={seats ?? []}
              bookings={tripBookings}
              driverName={driver?.name}
              onSeatPress={(_seat, booking) => {
                if (booking) {
                  router.push({ pathname: "/owner/booking/[id]", params: { id: booking.id } });
                } else {
                  openEdit();
                }
              }}
            />

            <View className="flex-row items-center justify-around rounded-full bg-elevated border border-secBorder py-2">
              <SeatLegend tone="bg-card border border-border" label={t("owner.seatOpenShort")} />
              <SeatLegend tone="bg-disable border border-secBorder" label={t("seats.reserved")} />
            </View>
          </Card>

          {/* Money */}
          <Card>
            <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted mb-1">
              {t("owner.money")}
            </Text>
            <DetailRow
              label={t("owner.bookedSoFar")}
              value={`${booked.toLocaleString("en-US")} ${t("common.afn")}`}
            />
            <DetailRow
              className="border-t border-border"
              label={t("owner.paidByHesabpay")}
              value={`${paid.toLocaleString("en-US")} ${t("common.afn")}`}
            />
            <DetailRow
              className="border-t border-border"
              label={t("owner.toCollectAgency")}
              value={`${(booked - paid).toLocaleString("en-US")} ${t("common.afn")}`}
              tone="warning"
            />
            <DetailRow
              className="border-t border-border"
              label={t("owner.ifAllSeatsSell")}
              value={`${allSold.toLocaleString("en-US")} ${t("common.afn")}`}
              valueClassName="font-bold"
            />
          </Card>

          {/* Milestones — same corridor timeline as the passenger trip screen */}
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
