import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

import { DriverProfileHelpCard } from "./DriverProfileHelpCard";

export function DriverProfileHelpSection() {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <DriverProfileHelpCard
      rows={[
        {
          icon: "support-agent",
          label: t("driver.sections.support"),
          sub: t("driver.sections.supportSub"),
          onPress: () => router.push("/driver/support"),
        },
        {
          icon: "policy",
          label: t("driver.sections.policies"),
          sub: t("driver.sections.policiesSub"),
          onPress: () => router.push("/driver/policies"),
        },
        {
          icon: "reviews",
          label: t("driver.sections.reviews"),
          sub: t("driver.sections.reviewsSub"),
          onPress: () => router.push("/driver/reviews"),
        },
        {
          icon: "receipt-long",
          label: t("driver.sections.statement"),
          sub: t("driver.sections.statementSub"),
          onPress: () => router.push("/driver/statement"),
        },
      ]}
    />
  );
}
