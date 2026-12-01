import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { OwnerBookingDetailsSkeleton } from "@/components/skeletons/OwnerSkeletons";
import { OwnerBookingRow } from "@/components/owner/OwnerBookingRow";
import { CabinManifest } from "@/components/trip/CabinManifest";
import { TripRouteHero } from "@/components/trip/TripRouteHero";
import { AppButton } from "@/components/ui/AppButton";
import { AppHeader } from "@/components/ui/AppHeader";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { DetailRow } from "@/components/ui/DetailRow";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen } from "@/components/ui/Screen";
import { showToast } from "@/components/ui/Toast";
import {
  useAcceptBooking,
  useBooking,
  useBookings,
  useDeclineBooking,
} from "@/lib/queries/bookingsQueries";
import { useDrivers } from "@/lib/queries/driversQueries";
import { useSeatMap, useTrips } from "@/lib/queries/tripsQueries";
import { formatRelativeDateTime, formatTripDate } from "@/lib/dates";
import { formatNumber } from "@/lib/format";
import { cn } from "@/utils/cn";

/**
 * One trip's booking request, in the same order the owner thinks about it:
 * the trip itself, the cabin and who holds which seat, everyone requesting
 * this departure, then what this specific request paid.
 */
export default function OwnerBookingDetailsScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const bookingQuery = useBooking(id);
  const { data: booking } = bookingQuery;
  const { data: trips } = useTrips();
  const { data: drivers } = useDrivers();
  const { data: ownerBookings } = useBookings("owner");
  const { data: seats } = useSeatMap(booking?.tripId);
  const accept = useAcceptBooking();
  const decline = useDeclineBooking();

  const trip = trips?.find((entry) => entry.id === booking?.tripId);
  const driver = drivers?.find((entry) => entry.id === trip?.driverId);
  const paid = booking?.paymentStatus === "paid";

  if (bookingQuery.isLoading) {
    return (
      <Screen contentClassName="pb-8">
        <View className="px-4 pt-3">
          <Text className="text-xl font-bold text-text">{t("owner.bookingDetailsTitle")}</Text>
        </View>
        <OwnerBookingDetailsSkeleton />
      </Screen>
    );
  }

  if (!booking) {
    return (
      <Screen contentClassName="pb-8">
        <View className="px-4 pt-3">
          <Text className="text-xl font-bold text-text">{t("owner.bookingDetailsTitle")}</Text>
        </View>
        <EmptyState
          icon="confirmation-number"
          title={t("owner.bookingNotFound")}
          description={t("owner.bookingNotFoundBody")}
          actionLabel={t("owner.bookingsTitle")}
          onAction={() => router.replace("/owner/bookings")}
        />
      </Screen>
    );
  }

  const createdLabel = formatRelativeDateTime(booking.createdAt, i18n.language);
  const tripSeats = seats ?? [];
  const bookedCount = tripSeats.filter((seat) => seat.status !== "available").length;

  // Every booking for this departure — pending requests included, even past
  // the four seats that are actually on sale.
  const tripBookings = (ownerBookings ?? [])
    .filter((entry) => entry.tripId === booking.tripId)
    .sort((a, b) => {
      const pending = Number(b.status === "new") - Number(a.status === "new");
      return pending || (a.seats[0] ?? "").localeCompare(b.seats[0] ?? "");
    });
  const pendingOnTrip = tripBookings.filter((entry) => entry.status === "new").length;

  const detailRows = [
    ...(booking.pickup ? [{ label: t("owner.pickup"), value: booking.pickup }] : []),
    ...(booking.luggage ? [{ label: t("owner.luggage"), value: booking.luggage }] : []),
    ...(booking.note ? [{ label: t("owner.noteOptional"), value: booking.note }] : []),
  ];

  return (
    <Screen
      contentClassName="pb-8"
      refreshing={bookingQuery.isRefetching}
      onRefresh={() => bookingQuery.refetch()}
      footer={
        // Pending requests are accepted/declined individually from the row
        // list below — no page-level confirm action duplicating that.
        booking.status !== "new" ? (
          <View className="flex-row gap-2.5 px-4 py-3 bg-mainBack border-t border-border">
            <AppButton
              label={t("owner.messagePassenger")}
              onPress={() =>
                showToast("success", t("owner.smsSent"), t("owner.smsSentSub", { phone: booking.phone }))
              }
              className="flex-1"
            />
          </View>
        ) : undefined
      }
    >
      <AppHeader
        title={t("owner.bookingHeader", { code: booking.code })}
        subtitle={createdLabel}
        right={
          <Badge
            label={
              booking.status === "new"
                ? t("owner.newTag")
                : booking.status === "confirmed"
                  ? t("owner.tabConfirmed")
                  : t("owner.tabCancelled")
            }
            tone={booking.status === "new" ? "amber" : booking.status === "confirmed" ? "green" : "red"}
            compact
          />
        }
      />

      <View className="px-4 gap-3">
        {/* Customer — the name this booking belongs to, on the page itself and
            not only inside the passengers list below. */}
        <Card className="p-4">
          <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted">
            {t("owner.customerSection")}
          </Text>
          <View className="flex-row items-center gap-3 mt-1.5">
            <Avatar initials={booking.initials} size="md" />
            <View className="flex-1">
              <Text className="text-md font-bold text-text" numberOfLines={1}>
                {booking.passengerName}
              </Text>
              <Text className="text-sm text-secText mt-0.5">{booking.phone}</Text>
            </View>
            <Badge
              label={t("owner.seatLabel", { seats: booking.seats.join(", ") })}
              tone="slate"
              compact
            />
          </View>
        </Card>

        {/* The trip exactly as it appears on the trips board */}
        {trip ? (
          <TripRouteHero
            trip={trip}
            driver={driver ?? undefined}
            onDriverPress={
              trip.driverId
                ? () => showToast("info", driver?.name ?? "", driver?.vehicleModel)
                : undefined
            }
            dateText={formatTripDate(trip.date, i18n.language)}
          />
        ) : null}

        {/* The car and everyone on it — the same cabin the trip screen shows */}
        <Card className="p-4">
          <View className="flex-row items-center justify-between gap-2">
            <View className="flex-1">
              <Text className="text-lg font-bold text-text">{t("owner.seatsHeading")}</Text>
              <Text className="text-xs text-secText mt-0.5">{t("owner.seatMapHint")}</Text>
            </View>
            <Badge
              label={t("owner.seatsBookedOf", {
                booked: bookedCount,
                total: trip?.seatsTotal ?? 4,
              })}
              tone="blue"
              icon="groups"
              compact
            />
          </View>

          <CabinManifest
            seats={tripSeats}
            bookings={tripBookings}
            driverName={driver?.name}
            onSeatPress={(_seat, other) => {
              if (other && other.id !== booking.id) {
                router.push({ pathname: "/owner/booking/[id]", params: { id: other.id } });
              }
            }}
          />

          <View className="flex-row items-center justify-around rounded-full bg-elevated border border-secBorder py-2">
            <SeatLegend tone="bg-card border border-border" label={t("owner.seatOpenShort")} />
            <SeatLegend tone="bg-disable border border-secBorder" label={t("seats.reserved")} />
          </View>
        </Card>

        {/* Who wants which seat — the same rows as the bookings board */}
        <Card>
          <View className="flex-row items-center justify-between gap-2">
            <Text className="text-lg font-bold text-text">{t("owner.tripBookings")}</Text>
            {pendingOnTrip > 0 ? (
              <Badge
                label={t("owner.pendingRequests", { count: pendingOnTrip })}
                tone="amber"
                compact
              />
            ) : null}
          </View>
          <Text className="text-xs text-secText mt-0.5">{t("owner.tripBookingsHint")}</Text>

          <View className="mt-1">
            {tripBookings.map((entry) => (
              <OwnerBookingRow
                key={entry.id}
                booking={entry}
                busy={accept.isPending || decline.isPending}
                onOpen={() =>
                  router.push({ pathname: "/owner/booking/[id]", params: { id: entry.id } })
                }
                onAccept={async () => {
                  try {
                    await accept.mutateAsync(entry.id);
                    showToast(
                      "success",
                      t("owner.bookingAccepted"),
                      t("owner.bookingAcceptedSub", {
                        code: entry.code,
                        name: entry.passengerName,
                      }),
                    );
                  } catch {
                    showToast("error", t("owner.couldNotAccept"), t("owner.tryAgain"));
                  }
                }}
                onDecline={async () => {
                  try {
                    await decline.mutateAsync(entry.id);
                    showToast(
                      "warning",
                      t("owner.bookingDeclined"),
                      t("owner.bookingDeclinedSub", {
                        code: entry.code,
                        name: entry.passengerName,
                      }),
                    );
                  } catch {
                    showToast("error", t("owner.couldNotDecline"), t("owner.tryAgain"));
                  }
                }}
              />
            ))}
          </View>
        </Card>

        {/* Passenger details */}
        {detailRows.length > 0 ? (
          <Card>
            <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted mb-1">
              {t("owner.passengerDetailsSection")}
            </Text>
            {detailRows.map((row, index) => (
              <View
                key={row.label}
                className={cn(
                  "flex-row items-start justify-between gap-4 py-2.5",
                  index > 0 && "border-t border-secBorder",
                )}
              >
                <Text className="text-base text-secText">{row.label}</Text>
                <Text className="flex-1 text-base-lg font-semibold text-text text-right">
                  {row.value}
                </Text>
              </View>
            ))}
          </Card>
        ) : null}

        {/* Money */}
        <Card>
          <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted">
            {t("owner.payment")}
          </Text>
          <View className="flex-row items-baseline gap-1.5 mt-1 mb-1">
            <Text className="text-3xl font-bold text-text">{formatNumber(booking.amount)}</Text>
            <Text className="text-base-lg font-semibold text-secText">{t("common.afn")}</Text>
          </View>
          <DetailRow
            className="border-t border-secBorder"
            label={trip?.service === "vip" ? t("owner.wholeCarFare") : t("owner.bookingFee")}
            value={`${formatNumber(booking.amount)} ${t("common.afn")}`}
          />
          <DetailRow
            className="border-t border-secBorder"
            label={t("owner.paidWith")}
            value={paid ? "HesabPay" : t("owner.cashAtGate")}
          />
          {booking.reference ? (
            <DetailRow
              className="border-t border-secBorder"
              label={t("owner.referenceShort")}
              value={booking.reference}
            />
          ) : null}
          <View className="flex-row items-center justify-between border-t border-secBorder py-2.5">
            <Text className="text-base text-secText flex-1">{t("owner.statusLabel")}</Text>
            <Badge
              label={paid ? t("common.paid") : t("owner.paysAtAgency")}
              tone={paid ? "green" : "amber"}
              compact
            />
          </View>
        </Card>
      </View>
    </Screen>
  );
}

function SeatLegend({ tone, label }: { tone: string; label: string }) {
  return (
    <View className="flex-row items-center gap-1">
      <View className={cn("w-2.5 h-2.5 rounded-[2px]", tone)} />
      <Text className="text-2xs font-semibold text-secText">{label}</Text>
    </View>
  );
}
