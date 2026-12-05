import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { AppHeader } from "@/components/ui/AppHeader";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Screen } from "@/components/ui/Screen";
import { colors } from "@/utils/theme";

export default function PaymentMethodsScreen() {
  const { t } = useTranslation();

  return (
    <Screen contentClassName="pb-8">
      <AppHeader title={t("paymentMethods.title")} />

      <View className="px-4 gap-3">
        {/* Cash is the only method the desk can settle today. */}
        <Card className="flex-row items-start gap-3 border-primarySolid">
          <View className="w-10 h-10 rounded-full bg-primarySoft items-center justify-center">
            <Icon name="payments" size={20} color={colors.primary} />
          </View>
          <View className="flex-1">
            <View className="flex-row items-center gap-2">
              <Text className="text-base-lg font-bold text-text">
                {t("paymentMethods.cash")}
              </Text>
              <Badge label={t("paymentMethods.default")} tone="green" compact />
            </View>
            <Text className="text-sm text-secText mt-1 leading-5">
              {t("paymentMethods.cashSub")}
            </Text>
          </View>
        </Card>

        <Card flat className="flex-row items-start gap-2.5 bg-disable border-transparent">
          <Icon name="info-outline" size={17} color={colors.secText} />
          <View className="flex-1">
            <Text className="text-sm font-semibold text-text">{t("paymentMethods.noOnline")}</Text>
            <Text className="text-sm text-secText leading-5 mt-1">
              {t("paymentMethods.note")}
            </Text>
          </View>
        </Card>

        <Text className="text-2xs text-muted leading-4 px-1">{t("paymentMethods.policyHint")}</Text>
      </View>
    </Screen>
  );
}
