import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Section } from "@/components/ui/Section";
import { showToast } from "@/components/ui/Toast";
import type { Driver } from "@/lib/api/types";
import { colors } from "@/utils/theme";

type Review = NonNullable<Driver["reviews"]>[number];

export function DriverReviewsCard({ reviews, driverName }: { reviews: Review[]; driverName: string }) {
  const { t } = useTranslation();

  return (
    <Section
      title={t("driverDetails.reviews")}
      action={reviews.length > 1 ? t("driverDetails.seeAll") : undefined}
      onAction={() => showToast("info", t("driverDetails.reviews"), driverName)}
    >
      {reviews.length === 0 ? (
        <Card flat>
          <Text className="text-sm text-secText">{t("driverDetails.noReviews")}</Text>
        </Card>
      ) : (
        reviews.map((review, index) => (
          <Card key={`${review.author}-${index}`} className="p-4">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-2">
                <Avatar initials={review.initials} size="sm" />
                <View>
                  <Text className="text-base-lg font-bold text-text" numberOfLines={1}>
                    {review.author}
                  </Text>
                  <Text className="text-xs text-secText mt-0.5">{review.ago}</Text>
                </View>
              </View>
              <View className="flex-row items-center gap-1">
                <Icon name="star" size={13} color={colors.warning} />
                <Text className="text-sm font-bold text-text">{review.rating.toFixed(1)}</Text>
              </View>
            </View>

            <Text className="text-sm text-secText leading-5 mt-2.5">“{review.text}”</Text>

            <View className="flex-row items-center gap-1.5 mt-3 pt-2.5 border-t border-secBorder">
              <Icon name="route" size={12} color={colors.muted} />
              <Text className="text-xs text-secText">{review.route}</Text>
            </View>
          </Card>
        ))
      )}
    </Section>
  );
}
