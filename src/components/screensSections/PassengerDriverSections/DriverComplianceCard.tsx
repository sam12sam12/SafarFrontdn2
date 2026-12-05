import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Section } from "@/components/ui/Section";
import type { Driver } from "@/lib/api/types";
import { colors } from "@/utils/theme";

/** The profile may only claim what the agency has on file. A missing date is
 * shown as missing, never hidden behind a green badge. */
export function DriverComplianceCard({ driver }: { driver: Driver }) {
  const { t } = useTranslation();

  const checks: { icon: IconName; title: string; detail: string; ok: boolean }[] = [
    {
      icon: "verified-user",
      title: t("driverDetails.mot"),
      detail: t("driverDetails.motDetail", { date: driver.motValid ?? t("driverDetails.notOnFile") }),
      ok: Boolean(driver.motValid),
    },
    {
      icon: "assignment",
      title: t("driverDetails.permit"),
      detail: driver.permitExpiry
        ? t("driverDetails.permitDetail", { date: driver.permitExpiry })
        : t("driverDetails.notOnFile"),
      ok: Boolean(driver.permitExpiry),
    },
    {
      icon: "fingerprint",
      title: t("driverDetails.licence"),
      detail: driver.licenceValid
        ? t("driverDetails.licenceDetail", { date: driver.licenceValid })
        : t("driverDetails.notOnFile"),
      ok: Boolean(driver.licenceValid),
    },
  ];

  return (
    <Section title={t("driverDetails.compliance")}>
      <Card className="py-0 px-4">
        {checks.map((check, index) => (
          <View key={check.title}>
            <View className="flex-row items-center gap-3 py-3.5">
              <View
                className={`w-9 h-9 rounded-full items-center justify-center ${
                  check.ok ? "bg-successSoft" : "bg-disable"
                }`}
              >
                <Icon
                  name={check.icon}
                  size={18}
                  color={check.ok ? colors.success : colors.secText}
                />
              </View>
              <View className="flex-1">
                <Text className="text-base-lg font-semibold text-text">{check.title}</Text>
                <Text className="text-sm text-secText mt-0.5 leading-4">{check.detail}</Text>
              </View>
              {check.ok ? (
                <Badge label={t("driverDetails.onFile")} tone="green" compact />
              ) : null}
            </View>
            {index < checks.length - 1 ? <View className="h-[1px] bg-secBorder ms-12" /> : null}
          </View>
        ))}
      </Card>
    </Section>
  );
}
