import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Card } from "@/components/ui/Card";

type Row = { label: string; value: number };

export function DriverStatsBreakdowns({
  byDirection,
  byService,
}: {
  byDirection: Row[];
  byService: Row[];
}) {
  const { t } = useTranslation();

  return (
    <View className="flex-row gap-2.5 mt-3">
      <Breakdown label={t("driver.byDirection")} rows={byDirection} />
      <Breakdown label={t("driver.byService")} rows={byService} split />
    </View>
  );
}

function Breakdown({ label, rows, split }: { label: string; rows: Row[]; split?: boolean }) {
  const total = rows.reduce((sum, row) => sum + row.value, 0) || 1;

  return (
    <Card className="flex-1 p-3">
      <Text className="text-2xs font-bold uppercase tracking-[0.8px] text-muted">{label}</Text>
      <View className="mt-2 gap-2">
        {rows.map((row) => (
          <View key={row.label} className="flex-row items-center justify-between gap-1">
            <Text className="text-2xs text-secText flex-1" numberOfLines={1}>
              {row.label}
            </Text>
            <Text className="text-xs font-bold text-text">{row.value}</Text>
          </View>
        ))}
      </View>
      <View className="flex-row h-1.5 rounded-full bg-disable overflow-hidden mt-3">
        {rows.map((row, index) => (
          <View
            key={row.label}
            style={{ width: `${(row.value / total) * 100}%` }}
            className={
              split
                ? index === 0
                  ? "bg-primarySolid"
                  : "bg-warning"
                : index === 0
                  ? "bg-primarySolid"
                  : "bg-primaryLight"
            }
          />
        ))}
      </View>
    </Card>
  );
}
