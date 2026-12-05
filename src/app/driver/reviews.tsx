import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { AppHeader } from "@/components/ui/AppHeader";
import { Screen } from "@/components/ui/Screen";
import { DRIVER_ID } from "@/lib/driverSession";
import { useDriverQuery } from "@/lib/queries/driversQueries";

export default function DriverReviewsScreen() {
  const { t } = useTranslation();
  const { data: driver, isLoading } = useDriverQuery(DRIVER_ID);
  const reviews = driver?.reviews ?? [];

  return (
    <Screen contentClassName="pb-10">
      <AppHeader title={t("driver.reviews.title")} subtitle={t("driver.reviews.subtitle")} />
      <View className="px-4 gap-3">
        {isLoading ? null : reviews.length === 0 ? (
          <Card className="items-center py-8">
            <Text className="text-sm text-muted">{t("driver.reviews.empty")}</Text>
          </Card>
        ) : (
          reviews.map((review) => (
            <Card key={`${review.author}-${review.ago}`}>
              <View className="flex-row items-center gap-2.5">
                <Avatar initials={review.initials} size="sm" />
                <View className="flex-1">
                  <Text className="text-sm font-bold text-text">{review.author}</Text>
                  <Text className="text-2xs text-muted mt-0.5">
                    {review.route} • {review.ago}
                  </Text>
                </View>
                <Badge label={`${review.rating.toFixed(1)} ★`} tone="amber" compact />
              </View>
              <Text className="text-sm text-secText italic leading-5 mt-3">“{review.text}”</Text>
            </Card>
          ))
        )}
      </View>
    </Screen>
  );
}
