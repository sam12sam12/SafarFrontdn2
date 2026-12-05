import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Ripple } from "@/components/ui/Ripple";
import type { Driver } from "@/lib/api/types";

export function DriverProfileReviewCard({
  driver,
  onPress,
}: {
  driver: Driver;
  onPress?: () => void;
}) {
  const { t } = useTranslation();
  const review = driver.review;

  return (
    <Card className="mt-3">
      <View className="flex-row items-center justify-between">
        <Text className="text-2xs font-bold uppercase tracking-[1px] text-muted">
          {t("driver.latestReview")}
        </Text>
        <Ripple onPress={onPress} accessibilityLabel={t("driver.viewAll", { count: driver.reviewCount ?? 0 })}>
          <Text className="text-xs font-semibold text-primary">
            {t("driver.viewAll", { count: driver.reviewCount ?? 0 })}
          </Text>
        </Ripple>
      </View>

      {review ? (
        <View className="rounded-md bg-mainBack border border-border p-3 mt-2.5">
          <View className="flex-row items-center gap-2.5">
            <Avatar initials={review.initials} size="sm" />
            <View className="flex-1">
              <Text className="text-xs font-bold text-text">{review.author}</Text>
              <Text className="text-2xs text-muted mt-0.5">
                {review.route} • {review.ago}
              </Text>
            </View>
            <Badge label={`${review.rating.toFixed(1)} ★`} tone="amber" compact />
          </View>
          <Text className="text-xs text-secText italic leading-4 mt-2.5">“{review.text}”</Text>
        </View>
      ) : null}
    </Card>
  );
}
