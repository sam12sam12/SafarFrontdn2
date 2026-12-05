import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import type { DriverStats } from "@/lib/api/types";
import { formatNumber } from "@/lib/format";
import { colors } from "@/utils/theme";

export function DriverStatementSummary({ stats }: { stats: DriverStats }) {
  const { t } = useTranslation();

  return (
    <Card>
      <Text className="text-2xs font-bold uppercase tracking-[1px] text-muted">
        {stats.monthLabel}
      </Text>
      <View className="mt-2">
        <SummaryRow label={t("driver.statementPage.gross")} value={stats.gross} strong />
        <SummaryRow label={t("driver.statementPage.net")} value={stats.earned} />
        <SummaryRow label={t("driver.statementPage.collected")} value={stats.collected} />
        <SummaryRow label={t("driver.statementPage.paid")} value={stats.paid} />
        <SummaryRow label={t("driver.statementPage.balance")} value={stats.balance} strong />
      </View>
      <Text className="text-2xs text-muted leading-4 mt-3">{t("driver.statementPage.note")}</Text>
      <View className="mt-3">
        <Badge label={t("driver.hero.nextPayoutNote")} tone="blue" icon="info" compact />
      </View>
    </Card>
  );
}

export function DriverStatementPayouts({ payouts }: { payouts: DriverStats["payouts"] }) {
  const { t } = useTranslation();

  return (
    <Card>
      <Text className="text-2xs font-bold uppercase tracking-[1px] text-muted">
        {t("driver.payoutHistory")}
      </Text>
      {payouts.length === 0 ? (
        <Text className="text-sm text-muted py-6 text-center">
          {t("driver.statementPage.empty")}
        </Text>
      ) : (
        payouts.map((payout, index) => (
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
        ))
      )}
    </Card>
  );
}

function SummaryRow({
  label,
  value,
  strong,
}: {
  label: string;
  value: number;
  strong?: boolean;
}) {
  return (
    <View className="flex-row items-center justify-between gap-3 py-1.5">
      <Text className="text-xs text-secText flex-1">{label}</Text>
      <Text
        className={`font-bold text-right ${strong ? "text-base-lg text-text" : "text-sm text-text"}`}
      >
        {formatNumber(value)} AFN
      </Text>
    </View>
  );
}
