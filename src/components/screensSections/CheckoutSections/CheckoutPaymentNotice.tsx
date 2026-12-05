import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { colors } from "@/utils/theme";

/** There is no payment gateway in this build, so checkout must not pretend
 * there is one. The fare is collected at boarding and recorded by the desk. */
export function CheckoutPaymentNotice({ total }: { total: number }) {
  const { t } = useTranslation();

  return (
    <Card className="border-primaryBorder bg-primarySoft/40">
      <View className="flex-row items-start gap-3">
        <View className="w-10 h-10 rounded-full bg-card items-center justify-center">
          <Icon name="payments" size={20} color={colors.primary} />
        </View>
        <View className="flex-1">
          <Text className="text-base-lg font-bold text-text">{t("payment.payAtBoarding")}</Text>
          <Text className="text-sm text-secText mt-1 leading-5">{t("payment.payAtBoardingSub")}</Text>
          <View className="flex-row items-baseline gap-1 mt-2">
            <Text className="text-md font-bold text-primary">
              {total.toLocaleString("en-US")}
            </Text>
            <Text className="text-xs font-semibold text-secText">{t("common.afn")}</Text>
            <Text className="text-xs text-secText">· {t("payment.dueAtBoarding")}</Text>
          </View>
        </View>
      </View>

      <View className="flex-row items-center gap-2 mt-3 rounded-base bg-card px-3 py-2">
        <Icon name="info-outline" size={14} color={colors.secText} />
        <Text className="text-2xs text-secText flex-1 leading-4">{t("payment.onlineUnavailable")}</Text>
      </View>
    </Card>
  );
}
