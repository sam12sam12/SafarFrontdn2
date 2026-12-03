import { Text, View } from "react-native";

import { MilestoneList } from "@/components/passenger/MilestoneList";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { IconButton } from "@/components/ui/IconButton";
import { Rating } from "@/components/ui/Rating";
import { showToast } from "@/components/ui/Toast";
import type { TrackingDetail } from "@/hooks/useTrackingDetail";

export function TrackingDriverCard({ detail }: { detail: TrackingDetail }) {
  const { t, driver, trip } = detail;

  if (!trip) return null;

  return (
    <Card>
      <View className="flex-row items-center gap-3">
        <Avatar
          initials={driver?.initials ?? "AW"}
          photo={driver?.photo}
          size="md"
          verified={Boolean(driver)}
        />
        <View className="flex-1">
          <Text className="text-base-lg font-bold text-text">
            {driver?.name ?? t("common.highwayCaptain")}
          </Text>
          <View className="flex-row items-center gap-2 mt-0.5">
            <Rating value={driver?.rating ?? 4.9} size={12} />
            <Text className="text-sm text-secText">
              · {driver?.vehicleModel ?? "Toyota Fielder"}
            </Text>
          </View>
          <Text className="text-sm text-secText mt-0.5">Plate {trip.vehiclePlate}</Text>
        </View>
        <View className="flex-row items-center gap-2">
          <IconButton
            icon="phone"
            accessibilityLabel={t("common.callDriver")}
            variant="soft"
            onPress={() =>
              showToast(
                "info",
                t("tracking.callingCaptain"),
                driver?.phone ?? t("tracking.callingCaptainSub"),
              )
            }
          />
          <IconButton
            icon="sms"
            accessibilityLabel={t("driverDetails.message")}
            variant="white"
            onPress={() =>
              showToast("info", t("tracking.messageSent"), t("tracking.messageSentSub"))
            }
          />
        </View>
      </View>
    </Card>
  );
}

export function TrackingMilestonesCard({ detail }: { detail: TrackingDetail }) {
  const { t, milestones } = detail;

  return (
    <Card>
      <View className="flex-row items-center justify-between mb-3">
        <Text className="text-lg font-bold text-text">{t("trip.milestones")}</Text>
        <Text className="text-sm font-semibold text-primary">{t("trip.liveLog")}</Text>
      </View>
      <MilestoneList items={milestones} />
    </Card>
  );
}
