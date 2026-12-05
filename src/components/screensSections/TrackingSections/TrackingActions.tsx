import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { shareMessage } from "@/lib/actions";
import type { Trip } from "@/lib/api/types";
import { formatTripDate } from "@/lib/dates";

export function TrackingActions({ trip }: { trip: Trip }) {
  const { t, i18n } = useTranslation();
  const router = useRouter();

  return (
    <View className="flex-row gap-2.5">
      <AppButton
        label={t("common.shareTrip")}
        variant="secondary"
        icon="share"
        iconPosition="left"
        className="flex-1"
        onPress={() =>
          shareMessage({
            title: t("ticket.shareTitle", { code: trip.code }),
            message: t("ticket.shareMessage", {
              code: trip.code,
              from: t(`common.${trip.from.toLowerCase()}`),
              to: t(`common.${trip.to.toLowerCase()}`),
              date: formatTripDate(trip.date, i18n.language),
              time: `${trip.departTime} ${trip.departPeriod}`,
              seats: "—",
            }),
            copiedTitle: t("ticket.copied"),
            copiedBody: t("ticket.copiedSub"),
            failedTitle: t("ticket.shareFailed"),
            failedBody: t("ticket.shareFailedSub"),
          })
        }
      />
      <AppButton
        label={t("common.tripDetails")}
        icon="chevron-right"
        className="flex-1"
        onPress={() => router.push({ pathname: "/passenger/trip/[id]", params: { id: trip.id } })}
      />
    </View>
  );
}
