import { Controller } from "react-hook-form";
import { Text, View } from "react-native";

import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import type { RateTripScreen } from "@/hooks/useRateTrip";
import { STARS } from "@/hooks/useRateTrip";
import { cn } from "@/utils/cn";
import { colors } from "@/utils/theme";

export function RateStarsCard({ screen }: { screen: RateTripScreen }) {
  const { t, control, driver, trip, booking } = screen;

  return (
    <Card className="items-center">
      <Avatar
        initials={driver?.initials ?? "AP"}
        photo={driver?.photo}
        size="lg"
        verified={Boolean(driver)}
      />
      <Text className="text-lg font-bold text-text mt-3">
        {driver?.name ?? t("common.highwayCaptain")}
      </Text>
      <Text className="text-sm text-secText mt-1">
        {t(`common.${trip?.from.toLowerCase() ?? "kandahar"}`)} →{" "}
        {t(`common.${trip?.to.toLowerCase() ?? "kabul"}`)} · {booking?.code}
      </Text>

      <Controller
        control={control}
        name="rating"
        render={({ field }) => (
          <>
            <View className="flex-row items-center gap-2 mt-5">
              {STARS.map((value) => (
                <Ripple
                  key={value}
                  onPress={() => field.onChange(value)}
                  accessibilityLabel={t("rate.stars", { count: value })}
                  accessibilityState={{ selected: field.value >= value }}
                  className="p-1"
                >
                  <Icon
                    name={field.value >= value ? "star" : "star-border"}
                    size={34}
                    color={field.value >= value ? colors.warning : colors.muted}
                  />
                </Ripple>
              ))}
            </View>
            <Text
              className={cn(
                "text-sm mt-2",
                field.value > 0 ? "text-text font-semibold" : "text-muted",
              )}
            >
              {field.value > 0 ? t(`rate.label${field.value}`) : t("rate.tapToRate")}
            </Text>
          </>
        )}
      />
    </Card>
  );
}
