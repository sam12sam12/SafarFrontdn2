import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import type { DriverStats } from "@/lib/api/types";
import { formatNumber } from "@/lib/format";
import { colors } from "@/utils/theme";

export function DriverStatsPayouts({ payouts }: { payouts: DriverStats["payouts"] }) {
  const { t } = useTranslation();

  return (
    <Card className="mt-3">
      <View className="flex-row items-center justify-between">
        <Text className="text-2xs font-bold uppercase tracking-[1px] text-muted">
          {t("driver.payoutHistory")}
        </Text>
        <Text className="text-xs font-semibold text-primary">{t("driver.sarafiLedger")}</Text>
      </View>

      {payouts.map((payout, index) => (
        <View key={payout.id}>
          <View className="flex-row items-center gap-2.5 py-3">
            <View className="w-8 h-8 rounded-full bg-successSoft items-center justify-center">
              <Icon name="check" size={16} color={colors.success} />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-semibold text-text">{payout.label}</Text>
              <Text className="text-2xs text-muted mt-0.5">{payout.meta}</Text>
            </View>
            <View className="items-end">
              <Text className="text-base-lg font-bold text-text">
                {formatNumber(payout.amount)}
              </Text>
              <Text className="text-2xs text-muted">AFN</Text>
            </View>
          </View>
          {index < payouts.length - 1 ? <View className="h-[1px] bg-secBorder ml-10" /> : null}
        </View>
      ))}
    </Card>
  );
}
