import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { colors } from "@/utils/theme";

/** Shown instead of the travel tips until the desk accepts the request: the
 * seats are held, but nothing is final yet. */
export function PendingNoticeCard() {
  const { t } = useTranslation();

  return (
    <Card className="border-warning">
      <View className="flex-row items-start gap-3">
        <View className="w-9 h-9 rounded-full bg-elevated items-center justify-center">
          <Icon name="schedule" size={18} color={colors.warning} />
        </View>
        <View className="flex-1">
          <Text className="text-base-lg font-bold text-text">
            {t("confirmed.pendingNoticeTitle")}
          </Text>
          <Text className="text-sm text-secText mt-1 leading-5">
            {t("confirmed.pendingNoticeBody")}
          </Text>
        </View>
      </View>
    </Card>
  );
}
