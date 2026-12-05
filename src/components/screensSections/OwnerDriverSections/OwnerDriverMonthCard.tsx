import { Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { showToast } from "@/components/ui/Toast";
import type { useOwnerDriverProfile } from "@/hooks/useOwnerDriverProfile";
import { formatNumber } from "@/lib/format";
import { colors } from "@/utils/theme";

function Metric({ label, value, icon }: { label: string; value: string; icon?: boolean }) {
  return (
    <Card className="flex-1 p-3.5 gap-1">
      <Text className="text-2xs font-bold uppercase tracking-[1px] text-muted">{label}</Text>
      <View className="flex-row items-baseline gap-1">
        <Text className="text-2xl font-bold text-text">{value}</Text>
        {icon ? <Icon name="star" size={14} color={colors.warning} /> : null}
      </View>
    </Card>
  );
}

/** This month's numbers and the payout box. */
export function OwnerDriverMonthCard({
  profile,
}: {
  profile: ReturnType<typeof useOwnerDriverProfile>;
}) {
  const { t, driver, stats, month, perTrip, lastPayout, paidThisMonth, setPaidThisMonth } = profile;
  if (!driver) return null;

  return (
    <>
      <Text className="text-2xs font-bold uppercase tracking-[1.4px] text-muted mt-1">
        {t("owner.monthSoFar", { month })}
      </Text>
      <View className="flex-row gap-2.5">
        <Metric label={t("owner.statTrips")} value={String(driver.tripsThisMonth)} />
        <Metric label={t("owner.ratingLabel")} value={driver.rating.toFixed(1)} icon />
      </View>
      <View className="flex-row gap-2.5">
        <Metric
          label={t("driver.metricCompletion")}
          value={`${stats?.completionPct ?? 0}%`}
        />
        <Metric label={t("owner.passengers")} value={String(stats?.passengers ?? 0)} />
      </View>

      <Card className="gap-2.5">
        <View className="flex-row items-center justify-between">
          <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted">
            {t("owner.payMonth", { month })}
          </Text>
          <Text className="text-sm text-secText">
            {t("owner.perTrip", { amount: formatNumber(perTrip) })}
          </Text>
        </View>
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-baseline gap-1.5">
            <Text className="text-4xl font-bold text-text">{formatNumber(stats?.earned ?? 0)}</Text>
            <Text className="text-base-lg font-semibold text-secText">{t("common.afn")}</Text>
          </View>
          <Badge label={t("owner.dueDate", { date: stats?.nextPayoutDate ?? "" })} tone="amber" />
        </View>
        <AppButton
          label={paidThisMonth ? t("owner.markPaidDone", { month }) : t("owner.markPaid", { month })}
          variant="dark"
          onPress={() => {
            setPaidThisMonth(true);
            showToast("success", t("owner.markPaid", { month }), t("owner.mockDisclaimer"));
          }}
        />
        {lastPayout ? (
          <Text className="text-2xs text-muted text-center">
            {t("owner.paidHistory", {
              month: lastPayout.label.split(" ")[0],
              amount: formatNumber(lastPayout.amount),
              date: lastPayout.meta.split("·")[0]?.replace("Paid ", "").trim(),
            })}
          </Text>
        ) : null}
      </Card>
    </>
  );
}
