import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Card } from "@/components/ui/Card";
import { DriverDivider, DriverProfileRow, DriverSectionLabel } from "./DriverProfileRow";

/** Support, policies, reviews and the statement — real destinations. */
export function DriverProfileHelpSection() {
  const { t } = useTranslation();
  const router = useRouter();

  const rows = [
    {
      icon: "support-agent" as const,
      title: t("driver.sections.support"),
      sub: t("driver.sections.supportSub"),
      onPress: () => router.push("/driver/support"),
    },
    {
      icon: "policy" as const,
      title: t("driver.sections.policies"),
      sub: t("driver.sections.policiesSub"),
      onPress: () => router.push("/driver/policies"),
    },
    {
      icon: "reviews" as const,
      title: t("driver.sections.reviews"),
      sub: t("driver.sections.reviewsSub"),
      onPress: () => router.push("/driver/reviews"),
    },
    {
      icon: "receipt-long" as const,
      title: t("driver.sections.statement"),
      sub: t("driver.sections.statementSub"),
      onPress: () => router.push("/driver/statement"),
    },
  ];

  return (
    <>
      <DriverSectionLabel label={t("driver.sections.help")} />
      <Card className="py-0 px-4">
        {rows.map((row, index) => (
          <View key={row.title}>
            <DriverProfileRow
              icon={row.icon}
              tone={index === 0 ? "blue" : "slate"}
              title={row.title}
              subtitle={row.sub}
              onPress={row.onPress}
            />
            {index < rows.length - 1 ? <DriverDivider /> : null}
          </View>
        ))}
      </Card>
    </>
  );
}
