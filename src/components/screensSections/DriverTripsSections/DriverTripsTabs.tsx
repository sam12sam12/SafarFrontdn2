import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Card } from "@/components/ui/Card";
import { FilterChips } from "@/components/ui/FilterChips";
import { Icon } from "@/components/ui/Icon";
import type { DriverTripsBoard, TabKey } from "@/hooks/useDriverTripsBoard";
import { colors } from "@/utils/theme";

/** Upcoming / Completed / All as the same pick-one pills the notifications
 * screen uses — no sliding segmented control. */
export function DriverTripsTabs({ board }: { board: DriverTripsBoard }) {
  return (
    <FilterChips
      options={board.tabs.map((item) => ({ label: item.label, value: item.key }))}
      value={board.tab}
      onChange={(value) => board.setTab(value as TabKey)}
    />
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
