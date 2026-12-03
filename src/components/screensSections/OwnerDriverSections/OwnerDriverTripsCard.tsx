import { useRouter } from "expo-router";
import { Text, View } from "react-native";

import { Card } from "@/components/ui/Card";
import { Ripple } from "@/components/ui/Ripple";
import type { useOwnerDriverProfile } from "@/hooks/useOwnerDriverProfile";
import { formatDayNumber, formatWeekday } from "@/lib/dates";

/** The next departures this driver is rostered on. */
export function OwnerDriverTripsCard({
  profile,
}: {
  profile: ReturnType<typeof useOwnerDriverProfile>;
}) {
  const router = useRouter();
  const { t, i18n, nextTrips } = profile;

  return (
    <Card className="gap-1">
      <View className="flex-row items-center justify-between">
        <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted">
          {t("owner.nextTrips")}
        </Text>
        <Ripple onPress={() => router.push("/owner/schedule")} accessibilityLabel={t("owner.giveTrip")}>
          <Text className="text-sm font-semibold text-primary">{t("owner.giveTrip")}</Text>
        </Ripple>
      </View>
      {nextTrips.map((trip) => {
        const weekday = formatWeekday(trip.date, i18n.language).toUpperCase();
        return (
          <Ripple
            key={trip.id}
            onPress={() => router.push({ pathname: "/owner/trip/[id]", params: { id: trip.id } })}
            accessibilityLabel={trip.code}
            className="flex-row items-center gap-2.5 py-2 border-t border-secBorder"
          >
            <View className="w-10 items-center rounded-sm bg-elevated py-1">
              <Text className="text-2xs font-semibold text-muted">{weekday}</Text>
              <Text className="text-base-lg font-bold text-text">
                {formatDayNumber(trip.date, i18n.language)}
              </Text>
            </View>
            <View className="flex-1">
              <Text className="text-base-lg font-semibold text-text">
                {trip.from} → {trip.to}
              </Text>
              <Text className="text-2xs text-secText">
                {trip.departTime} {trip.departPeriod} ·{" "}
                {trip.service === "vip"
                  ? `${t("owner.serviceVip")} · ${t("owner.wholeCar")}`
                  : t("owner.bookingFilterShared")}{" "}
                ·{trip.seatsBooked}/{trip.seatsTotal} {t("common.seats")}
              </Text>
            </View>
          </Ripple>
        );
      })}
    </Card>
  );
}
