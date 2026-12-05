import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Card } from "@/components/ui/Card";
import { Icon, type IconName } from "@/components/ui/Icon";
import { colors } from "@/utils/theme";

type Policy = {
  key: string;
  titleKey: string;
  bodyKey: string;
  icon: IconName;
};

const POLICIES: Policy[] = [
  { key: "cancel", titleKey: "policies.cancelTitle", bodyKey: "policies.cancelBody", icon: "cancel" },
  { key: "refund", titleKey: "policies.refundTitle", bodyKey: "policies.refundBody", icon: "paid" },
  { key: "pay", titleKey: "policies.payTitle", bodyKey: "policies.payBody", icon: "payments" },
  { key: "privacy", titleKey: "policies.privacyTitle", bodyKey: "policies.privacyBody", icon: "lock" },
  { key: "terms", titleKey: "policies.termsTitle", bodyKey: "policies.termsBody", icon: "gavel" },
];

/** One card per topic, each body a short numbered list from the translation. */
export function PolicyContent() {
  const { t } = useTranslation();

  return (
    <View className="px-4 gap-3">
      <Card className="bg-primarySoft/40 border-primaryBorder">
        <View className="flex-row items-start gap-2.5">
          <Icon name="info-outline" size={18} color={colors.primary} />
          <Text className="flex-1 text-sm text-secText leading-5">{t("policies.intro")}</Text>
        </View>
      </Card>

      {POLICIES.map((policy) => (
        <Card key={policy.key}>
          <View className="flex-row items-center gap-2.5">
            <View className="w-9 h-9 rounded-full bg-primarySoft items-center justify-center">
              <Icon name={policy.icon} size={17} color={colors.primary} />
            </View>
            <Text className="flex-1 text-lg font-bold text-text">{t(policy.titleKey)}</Text>
          </View>
          <Text className="text-sm text-secText leading-6 mt-3">{t(policy.bodyKey)}</Text>
        </Card>
      ))}

      <Text className="text-2xs text-muted text-center leading-4 mt-1 mb-2">
        {t("policies.footer")}
      </Text>
    </View>
  );
}
