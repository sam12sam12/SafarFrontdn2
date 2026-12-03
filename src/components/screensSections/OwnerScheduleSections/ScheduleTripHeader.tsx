import { Text, View } from "react-native";

import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import type { ScheduleTripScreen } from "@/hooks/useScheduleTrip";
import { colors } from "@/utils/theme";

export function ScheduleTripHeader({ screen }: { screen: ScheduleTripScreen }) {
  const { t, step, goBack } = screen;

  return (
    <View className="flex-row items-center gap-3 px-4 pt-3 pb-1">
      <Ripple
        onPress={goBack}
        accessibilityLabel={step === 1 ? t("common.close") : t("owner.backStep")}
        className="w-10 h-10 rounded-full bg-card border border-border items-center justify-center"
      >
        <Icon name={step === 1 ? "close" : "arrow-back"} size={19} color={colors.text} />
      </Ripple>
      <View className="flex-1">
        <Text className="text-xl font-bold text-text">{t("owner.scheduleTitle")}</Text>
        <Text className="text-sm text-secText mt-0.5">{t("owner.scheduleSubtitle")}</Text>
      </View>
    </View>
  );
}
