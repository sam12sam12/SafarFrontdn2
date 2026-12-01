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
import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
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
import { colors } from "@/utils/theme";

/**
 * One booking, in the same order the owner thinks about it: who is travelling,
 * the trip they are on, the seats they hold, what they paid, then the trail and
 * the follow-up actions.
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

  if (bookingQuery.isLoading || !booking) {
    return (
      <Screen contentClassName="pb-8">
        <View className="px-4 pt-3">
          <Text className="text-xl font-bold text-text">{t("owner.bookingDetailsTitle")}</Text>
        </View>
        <OwnerBookingDetailsSkeleton />
      </Screen>
    );
  }

  const wholeCar = trip?.service === "vip" || booking.seats.length > 1;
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

  const history = [
    {
      label: wholeCar ? t("owner.historyBooked") : t("owner.historyBookedSeat"),
      time: createdLabel,
      done: true,
    },
    ...(paid
      ? [
          {
            label: t("owner.paidWithHesabpay", { amount: formatNumber(booking.amount) }),
            time: createdLabel,
            done: true,
          },
        ]
      : []),
    ...(booking.status === "new"
      ? [{ label: t("owner.waitingAccept"), time: t("owner.now"), done: false }]
      : []),
  ];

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
        <View className="flex-row gap-2.5 px-4 py-3 bg-mainBack border-t border-border">
          {booking.status === "new" ? (
            <>
              <AppButton
                label={t("owner.declineRefund")}
                variant="danger"
                className="flex-1"
                loading={decline.isPending}
                onPress={async () => {
                  try {
                    await decline.mutateAsync(booking.id);
                    showToast("warning", t("owner.requestDeclined"), t("owner.seatsReleased"));
                  } catch {
                    showToast("error", t("owner.couldNotDecline"), t("owner.tryAgain"));
                  }
                }}
              />
              <AppButton
                label={t("owner.acceptBooking")}
                className="flex-[1.4]"
                loading={accept.isPending}
                onPress={async () => {
                  try {
                    await accept.mutateAsync(booking.id);
                    showToast(
                      "success",
                      t("owner.bookingAccepted"),
                      t("owner.bookingConfirmedSub", { code: booking.code }),
                    );
                  } catch {
                    showToast("error", t("owner.couldNotAccept"), t("owner.tryAgain"));
                  }
                }}
              />
            </>
          ) : (
            <AppButton
              label={t("owner.messagePassenger")}
              onPress={() =>
                showToast("success", t("owner.smsSent"), t("owner.smsSentSub", { phone: booking.phone }))
              }
              className="flex-1"
            />
          )}
        </View>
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
        {/* Traveller */}
        <Card className="gap-3">
          <View className="flex-row items-center gap-3">
            <Avatar initials={booking.initials} size="lg" />
            <View className="flex-1">
              <Text className="text-lg font-bold text-text" numberOfLines={1}>
                {booking.passengerName}
              </Text>
              <Text className="text-base text-secText mt-0.5">{booking.phone}</Text>
              <Text className="text-sm text-secText mt-0.5">
                {booking.thirdTrip
                  ? t("owner.thirdTripWithYou")
                  : t("owner.tripsWithYou", { count: 1 })}
              </Text>
            </View>
          </View>
          <View className="flex-row gap-2">
            <AppButton
              label={t("owner.call")}
              onPress={() => showToast("info", t("owner.calling"), booking.phone)}
              variant="ghost"
              size="sm"
              icon="phone"
              iconPosition="left"
              className="flex-1"
            />
            <AppButton
              label={t("owner.sms")}
              onPress={() =>
                showToast("success", t("owner.smsSent"), t("owner.smsSentSub", { phone: booking.phone }))
              }
              variant="ghost"
              size="sm"
              icon="sms"
              iconPosition="left"
              className="flex-1"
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
            activeSeats={booking.seats}
            onSeatPress={(seat, other) => {
              if (other && other.id !== booking.id) {
                router.push({ pathname: "/owner/booking/[id]", params: { id: other.id } });
              }
            }}
          />

          <View className="flex-row items-center justify-around rounded-full bg-elevated border border-secBorder py-2">
            <SeatLegend tone="bg-disable border border-secBorder" label={t("owner.seatOpenShort")} />
            <SeatLegend tone="bg-primary" label={t("bookings.paid")} />
            <SeatLegend tone="bg-warning" label={t("owner.unpaidLegend")} />
            <SeatLegend tone="bg-text" label={t("seats.driver")} />
          </View>

          <View className="flex-row items-center justify-center gap-1.5 mt-2">
            <View className="w-2.5 h-2.5 rounded-full bg-warning" />
            <Text className="text-2xs text-muted">{t("owner.activeSeatHint")}</Text>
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
                highlighted={entry.id === booking.id}
                onOpen={() =>
                  router.push({ pathname: "/owner/booking/[id]", params: { id: entry.id } })
                }
                onAccept={async () => {
                  try {
                    await accept.mutateAsync(entry.id);
                    showToast(
                      "success",
                      t("owner.bookingAccepted"),
                      t("owner.bookingAcceptedSub", { code: entry.code }),
                    );
                  } catch {
                    showToast("error", t("owner.couldNotAccept"), t("owner.tryAgain"));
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

        {/* Trail */}
        <Card>
          <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted mb-2">
            {t("owner.history")}
          </Text>
          {history.map((item, index) => (
            <View key={`${item.label}-${index}`} className="flex-row items-start gap-3 py-2">
              <View className="items-center w-3 mt-1">
                <View
                  className={
                    item.done
                      ? "w-3 h-3 rounded-full bg-primary"
                      : "w-3 h-3 rounded-full border-2 border-warning bg-card"
                  }
                />
                {index < history.length - 1 ? <View className="w-[1.5px] h-6 bg-border" /> : null}
              </View>
              <Text className="text-base-lg font-semibold text-text flex-1">{item.label}</Text>
              <Text className="text-sm text-muted">{item.time}</Text>
            </View>
          ))}
        </Card>

        <Card className="py-1">
          <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted">
            {t("owner.more")}
          </Text>
          {[
            { title: t("owner.moveAnotherTrip"), subtitle: t("owner.moveAnotherTripSub") },
            { title: t("owner.resendTicket"), subtitle: t("owner.resendTicketSub") },
            { title: t("owner.addNote"), subtitle: t("owner.addNoteSub") },
          ].map((row) => (
            <Ripple
              key={row.title}
              onPress={() => showToast("info", row.title, row.subtitle)}
              accessibilityLabel={row.title}
              className="flex-row items-center gap-3 py-3 border-t border-secBorder"
            >
              <View className="flex-1">
                <Text className="text-base-lg font-semibold text-text">{row.title}</Text>
                <Text className="text-sm text-secText mt-0.5">{row.subtitle}</Text>
              </View>
              <Icon name="chevron-right" size={20} color={colors.muted} />
            </Ripple>
          ))}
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
