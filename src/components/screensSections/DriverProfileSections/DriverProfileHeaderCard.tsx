import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { DriverAvatar } from "@/components/driver/DriverAvatar";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import type { Driver } from "@/lib/api/types";
import { colors } from "@/utils/theme";

export function DriverProfileHeaderCard({ driver }: { driver: Driver }) {
  const { t } = useTranslation();

  return (
    <Card className="p-4">
      <View className="flex-row items-start gap-3">
        <DriverAvatar initials={driver.initials} size={78} tone="soft" verified={driver.online} />
        <View className="flex-1 pt-1">
          <Text className="text-lg font-bold text-text" numberOfLines={1}>
            {driver.name}
          </Text>
          <Text className="text-xs text-secText mt-0.5">{t("driver.role")}</Text>
          <View className="flex-row items-center gap-1 rounded-full bg-disable border border-border px-2 py-1 mt-2 self-start">
            <Icon name="verified" size={12} color={colors.secText} />
            <Text className="text-2xs font-bold uppercase tracking-[0.6px] text-secText">
              {t("driver.vetted")}
            </Text>
          </View>
        </View>
      </View>

      <View className="flex-row gap-2 mt-4">
        <ProfileMetric label={t("driver.rating")} value={`${driver.rating.toFixed(1)} ★`} />
        <ProfileMetric label={t("driver.trips")} value={String(driver.totalTrips)} />
        <ProfileMetric label={t("driver.withUs")} value={driver.joinedLabel} />
      </View>
    </Card>
  );
}

function ProfileMetric({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-1 rounded-md bg-mainBack border border-border items-center py-2.5 px-1">
      <Text className="text-2xs font-bold uppercase tracking-[0.5px] text-muted">{label}</Text>
      <Text className="text-lg font-bold text-text mt-1" numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}
