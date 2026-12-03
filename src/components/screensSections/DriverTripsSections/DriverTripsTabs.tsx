import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import type { DriverTripsBoard } from "@/hooks/useDriverTripsBoard";
import { cn } from "@/utils/cn";
import { colors } from "@/utils/theme";

export function DriverTripsTabs({ board }: { board: DriverTripsBoard }) {
  const { tab, setTab, tabs } = board;

  return (
    <View className="flex-row items-center bg-disable rounded-full p-1">
      {tabs.map((item) => {
        const active = tab === item.key;
        return (
          <Ripple
            key={item.key}
            onPress={() => setTab(item.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={item.label}
            className={cn(
              "flex-1 rounded-full py-1.5 items-center justify-center",
              active && "bg-card shadow-sm shadow-shadowColor",
            )}
          >
            <Text
              className={cn("text-sm font-semibold", active ? "text-primary" : "text-secText")}
              numberOfLines={1}
            >
              {item.label}
            </Text>
          </Ripple>
        );
      })}
    </View>
  );
}

export function DriverTripsEmpty() {
  const { t } = useTranslation();

  return (
    <Card className="items-center py-8">
      <View className="w-11 h-11 rounded-full bg-primarySoft items-center justify-center">
        <Icon name="event-busy" size={22} color={colors.primary} />
      </View>
      <Text className="text-base-lg font-bold text-text mt-3">{t("driver.noTrips")}</Text>
      <Text className="text-sm text-muted text-center mt-1">{t("driver.noTripsSub")}</Text>
    </Card>
  );
}
