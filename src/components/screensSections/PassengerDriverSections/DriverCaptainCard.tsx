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

export function DriverCaptainCard({
  driver,
  reviewCount,
}: {
  driver: Driver;
  reviewCount: number;
}) {
  const { t } = useTranslation();

  return (
    <Card className="items-center pt-5">
      <Avatar
        initials={driver.initials}
        photo={driver.photo}
        size="2xl"
        verified
        online={driver.online}
      />

      <Text className="text-xl font-bold text-text mt-3 text-center" numberOfLines={1}>
        {driver.name}
      </Text>
      <Text className="text-sm text-secText mt-1">{t("driverDetails.role")}</Text>

      <View className="flex-row items-center gap-2 mt-2.5">
        <Badge label={t(`common.${driver.base.toLowerCase()}`)} tone="slate" icon="place" compact />
        <Badge label={driver.joinedLabel} tone="blue" icon="workspace-premium" compact />
      </View>

      <View className="flex-row items-stretch w-full mt-4 rounded-base bg-elevated border border-secBorder">
        <Stat
          label={t("driverDetails.statRating")}
          value={driver.rating.toFixed(1)}
          icon="star"
          iconColor={colors.warning}
        />
        <View className="w-[1px] bg-secBorder my-2.5" />
        <Stat label={t("driverDetails.statTrips")} value={String(driver.totalTrips)} />
        <View className="w-[1px] bg-secBorder my-2.5" />
        <Stat label={t("driverDetails.statReviews")} value={String(reviewCount)} />
      </View>

      <View className="flex-row gap-2.5 w-full mt-4 mb-1">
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
          onPress={() => showToast("success", t("driverDetails.message"), t("driverDetails.messageSub"))}
        />
      </View>
    </Card>
  );
}

function Stat({
  label,
  value,
  icon,
  iconColor,
}: {
  label: string;
  value: string;
  icon?: IconName;
  iconColor?: string;
}) {
  return (
    <View className="flex-1 items-center py-2.5">
      <View className="flex-row items-center gap-1">
        {icon ? <Icon name={icon} size={12} color={iconColor ?? colors.secText} /> : null}
        <Text className="text-base-lg font-bold text-text">{value}</Text>
      </View>
      <Text className="text-2xs font-semibold text-secText mt-0.5" numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}
