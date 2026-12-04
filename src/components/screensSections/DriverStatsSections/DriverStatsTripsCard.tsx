import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Card } from "@/components/ui/Card";
import { Ripple } from "@/components/ui/Ripple";
import { showToast } from "@/components/ui/Toast";

export function DriverStatsTripsCard({
  weekly,
  trips,
}: {
  weekly: { label: string; value: number }[];
  trips: number;
}) {
  const { t } = useTranslation();
  const max = Math.max(...weekly.map((item) => item.value), 1);

  return (
    <Card className="mt-3">
      <View className="flex-row items-center justify-between">
        <Text className="text-lg font-bold text-text">{t("driver.tripsCompleted")}</Text>
        <Text className="text-2xs text-muted">{t("driver.tapBar", { count: trips })}</Text>
      </View>

      <View className="mt-4">
        <View className="h-[128px] justify-end relative">
          {[0.33, 0.66, 1].map((line) => (
            <View
              key={line}
              className="absolute left-0 right-0 border-t border-dashed border-border"
              style={{ bottom: `${line * 100}%` }}
            />
          ))}
          <View className="flex-row items-end justify-between gap-3 h-full px-1">
            {weekly.map((item) => {
              const height = item.value === 0 ? 3 : Math.max(10, (item.value / max) * 112);
              return (
                <Ripple
                  key={item.label}
                  onPress={() =>
                    showToast("info", item.label, `${item.value} · ${t("driver.tripsCompleted")}`)
                  }
                  accessibilityLabel={`${item.label}: ${item.value}`}
                  className="flex-1 items-center justify-end"
                >
                  <View
                    className={`w-full max-w-[36px] rounded-t-[5px] ${
                      item.value === 0 ? "bg-disable" : "bg-primarySolid"
                    }`}
                    style={{ height }}
                  />
                </Ripple>
              );
            })}
          </View>
        </View>
        <View className="flex-row justify-between gap-3 mt-2">
          {weekly.map((item) => (
            <Text key={item.label} className="flex-1 text-center text-xs text-secText">
              {item.label}
            </Text>
          ))}
        </View>
      </View>
    </Card>
  );
}
