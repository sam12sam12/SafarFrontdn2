import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import type { Driver } from "@/lib/api/types";
import { colors } from "@/utils/theme";

export function DriverProfileVehicleCard({ driver }: { driver: Driver }) {
  const { t } = useTranslation();
  const duty = driver.online
    ? driver.status === "on-road"
      ? t("driver.duty.onRoad")
      : t("driver.duty.available")
    : t("driver.duty.off");

  return (
    <Card className="mt-3">
      <View className="flex-row items-center justify-between">
        <Text className="text-2xs font-bold uppercase tracking-[1px] text-muted">
          {t("driver.assignedVehicle")}
        </Text>
        <Badge
          label={duty}
          tone={driver.online ? "green" : "slate"}
          icon="circle"
          compact
        />
      </View>

      <View className="flex-row items-center gap-2.5 mt-3">
        <View className="w-11 h-11 rounded-md bg-primarySoft items-center justify-center">
          <Icon name="directions-car" size={22} color={colors.primary} />
        </View>
        <View className="flex-1">
          <Text className="text-base-lg font-bold text-text">{driver.vehicleModel}</Text>
          <Text className="text-xs text-secText mt-0.5" numberOfLines={1}>
            {t("driver.vehicleSpecsPlain", {
              plate: driver.plate,
              color: driver.vehicleColor ?? "—",
            })}
          </Text>
        </View>
      </View>

      <View className="flex-row gap-2 mt-3">
        <View className="flex-1 rounded-md bg-mainBack border border-border px-2.5 py-2">
          <Text className="text-2xs font-bold uppercase tracking-[0.5px] text-muted">
            {t("driver.nextService")}
          </Text>
          <View className="flex-row items-center gap-1 mt-1">
            <Icon name="build" size={13} color={colors.text} />
            <Text className="text-xs font-bold text-text">
              {t("driver.nextServiceValue", {
                km: (driver.nextServiceKm ?? 0).toLocaleString("en-US"),
              })}
            </Text>
          </View>
        </View>
        <View className="flex-1 rounded-md bg-mainBack border border-border px-2.5 py-2">
          <Text className="text-2xs font-bold uppercase tracking-[0.5px] text-muted">
            {t("driver.motInspection")}
          </Text>
          <Text className="text-xs font-bold text-text mt-1">
            {t("driver.motValue", { date: driver.motValid ?? "—" })}
          </Text>
        </View>
      </View>
    </Card>
  );
}
