import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Section } from "@/components/ui/Section";
import { colors } from "@/utils/theme";

const CHECKS = [
  {
    icon: "verified-user" as const,
    tone: "bg-successSoft",
    color: colors.success,
    titleKey: "driverDetails.mot",
    detailKey: "driverDetails.motDetail",
    badgeKey: "driverDetails.motBadge",
    badgeTone: "green" as const,
  },
  {
    icon: "fingerprint" as const,
    tone: "bg-primarySoft",
    color: colors.primary,
    titleKey: "driverDetails.nsia",
    detailKey: "driverDetails.nsiaDetail",
    badgeKey: "driverDetails.nsiaBadge",
    badgeTone: "blue" as const,
  },
  {
    icon: "shield" as const,
    tone: "bg-primarySoft",
    color: colors.primary,
    titleKey: "driverDetails.infractions",
    detailKey: "driverDetails.infractionsDetail",
    badgeKey: undefined,
    badgeTone: undefined,
  },
];

export function DriverComplianceCard({ motValid }: { motValid?: string }) {
  const { t } = useTranslation();

  return (
    <Section title={t("driverDetails.compliance")}>
      <Card className="py-0 px-4">
        {CHECKS.map((check, index) => (
          <View key={check.titleKey}>
            <View className="flex-row items-center gap-3 py-3.5">
              <View className={`w-9 h-9 rounded-full items-center justify-center ${check.tone}`}>
                <Icon name={check.icon} size={18} color={check.color} />
              </View>
              <View className="flex-1">
                <Text className="text-base-lg font-semibold text-text">{t(check.titleKey)}</Text>
                <Text className="text-sm text-secText mt-0.5 leading-4">
                  {t(check.detailKey, { date: motValid ?? "—" })}
                </Text>
              </View>
              {check.badgeKey ? (
                <Badge label={t(check.badgeKey)} tone={check.badgeTone} compact />
              ) : null}
            </View>
            {index < CHECKS.length - 1 ? (
              <View className="h-[1px] bg-secBorder ms-12" />
            ) : null}
          </View>
        ))}
      </Card>
    </Section>
  );
}
