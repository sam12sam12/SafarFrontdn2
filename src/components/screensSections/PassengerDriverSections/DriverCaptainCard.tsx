import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Icon, type IconName } from "@/components/ui/Icon";
import { showToast } from "@/components/ui/Toast";
import type { Driver } from "@/lib/api/types";
import { colors } from "@/utils/theme";

/**
 * The captain, front and centre: photo, verified badge, glass-free stat tiles
 * on the card surface, and the two ways to reach them. Everything a passenger
 * checks before boarding sits in one glance.
 */
export function DriverCaptainCard({
  driver,
  reviewCount,
}: {
  driver: Driver;
  reviewCount: number;
}) {
  const { t } = useTranslation();

  const duty = driver.online
    ? driver.status === "on-road"
      ? t("driver.duty.onRoad")
      : t("driver.duty.available")
    : t("driver.duty.off");

  return (
    <Card className="items-center p-5">
      <View className="w-full flex-row items-center justify-between">
        <View className="flex-row items-center gap-1.5 rounded-full bg-primarySoft px-2.5 py-1">
          <Icon name="verified" size={11} color={colors.primary} />
          <Text className="text-2xs font-bold uppercase tracking-[0.8px] text-primary">
            {t("driverDetails.verifiedCaptain")}
          </Text>
        </View>
        <Badge label={duty} tone={driver.online ? "green" : "slate"} icon="circle" compact />
      </View>

      <View className="items-center mt-4">
        <View className="rounded-full border-2 border-primaryBorder bg-primarySoft p-1">
          <Avatar
            initials={driver.initials}
            photo={driver.photo}
            size="2xl"
            verified
            online={driver.online}
          />
        </View>

        <View className="flex-row items-center gap-1.5 mt-3">
          <Text className="text-2xl font-bold text-text text-center" numberOfLines={1}>
            {driver.name}
          </Text>
          <Icon name="verified" size={18} color={colors.primary} />
        </View>
        <Text className="text-sm font-semibold text-secText mt-1">{t("driverDetails.role")}</Text>

        <View className="flex-row items-center gap-2 mt-3">
          <InfoChip icon="place" label={t(`common.${driver.base.toLowerCase()}`)} />
          <InfoChip icon="workspace-premium" label={driver.joinedLabel} />
        </View>
      </View>

      <View className="flex-row gap-2 w-full mt-5">
        <Stat
          icon="star"
          iconColor={colors.warning}
          value={driver.rating.toFixed(1)}
          label={t("driverDetails.statRating")}
        />
        <Stat
          icon="route"
          value={String(driver.totalTrips)}
          label={t("driverDetails.statTrips")}
        />
        <Stat
          icon="chat-bubble-outline"
          value={String(reviewCount)}
          label={t("driverDetails.statReviews")}
        />
      </View>

      <View className="flex-row gap-2.5 w-full mt-4">
        <AppButton
          className="flex-1"
          label={t("driverDetails.call")}
          icon="phone"
          iconPosition="left"
          onPress={() => showToast("info", t("driverDetails.call"), driver.phone)}
        />
        <AppButton
          className="flex-1"
          variant="ghost"
          label={t("driverDetails.message")}
          icon="chat-bubble-outline"
          iconPosition="left"
          onPress={() =>
            showToast("success", t("driverDetails.message"), t("driverDetails.messageSub"))
          }
        />
      </View>
    </Card>
  );
}

function InfoChip({ icon, label }: { icon: IconName; label: string }) {
  return (
    <View className="flex-row items-center gap-1 rounded-full border border-secBorder bg-elevated px-2.5 py-1">
      <Icon name={icon} size={11} color={colors.primary} />
      <Text className="text-2xs font-semibold text-secText" numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

function Stat({
  icon,
  iconColor,
  value,
  label,
}: {
  icon: IconName;
  iconColor?: string;
  value: string;
  label: string;
}) {
  return (
    <View className="flex-1 items-center rounded-md border border-secBorder bg-elevated px-2 py-2.5">
      <View className="flex-row items-center gap-1">
        <Icon name={icon} size={12} color={iconColor ?? colors.primary} />
        <Text className="text-base-lg font-bold text-text">{value}</Text>
      </View>
      <Text
        className="text-2xs font-semibold uppercase tracking-[0.6px] text-muted mt-0.5"
        numberOfLines={1}
      >
        {label}
      </Text>
    </View>
  );
}
