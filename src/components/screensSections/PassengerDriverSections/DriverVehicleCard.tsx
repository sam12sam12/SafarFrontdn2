import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Section } from "@/components/ui/Section";
import type { Driver } from "@/lib/api/types";
import { colors } from "@/utils/theme";

/** The car the passenger should look for at the gate. */
export function DriverVehicleCard({ driver }: { driver: Driver }) {
  const { t } = useTranslation();

  return (
    <Section title={t("driverDetails.vehicle")}>
      <Card className="p-4">
        <View className="flex-row items-center gap-3">
          <View className="w-12 h-12 rounded-xl bg-primarySoft border border-primaryBorder items-center justify-center">
            <Icon name="directions-car" size={24} color={colors.primary} />
          </View>
          <View className="flex-1">
            <Text className="text-md font-bold text-text" numberOfLines={1}>
              {driver.vehicleModel}
            </Text>
            <Text className="text-sm text-secText mt-0.5" numberOfLines={1}>
              {t("driver.vehicleSpecsPlain", {
                plate: driver.plate,
                color: driver.vehicleColor ?? "—",
              })}
            </Text>
          </View>
        </View>

        <View className="flex-row items-center gap-2 mt-3.5 pt-3 border-t border-secBorder">
          <Badge label={t("common.ac")} tone="slate" icon="ac-unit" compact />
          <Badge label={t("common.bags")} tone="slate" icon="luggage" compact />
          <View className="flex-1" />
          <View className="flex-row items-center gap-1.5">
            <View className="w-6 h-6 rounded-base bg-elevated border border-secBorder items-center justify-center">
              <Icon name="badge" size={13} color={colors.secText} />
            </View>
            <Text className="text-xs font-bold tracking-[1px] text-text" numberOfLines={1}>
              {driver.plate}
            </Text>
          </View>
        </View>
      </Card>
    </Section>
  );
}
