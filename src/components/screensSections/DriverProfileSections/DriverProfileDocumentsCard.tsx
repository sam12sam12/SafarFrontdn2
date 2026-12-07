import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Card } from "@/components/ui/Card";
import type { Driver } from "@/lib/api/types";
import { DriverDivider, DriverProfileRow, DriverSectionLabel } from "./DriverProfileRow";

/** The driver's own compliance record — the same fields dispatch sees. */
export function DriverProfileDocumentsCard({ driver }: { driver: Driver }) {
  const { t } = useTranslation();

  const rows = [
    {
      icon: "verified-user" as const,
      label: t("driver.documents.mot"),
      value: driver.motValid
        ? t("driver.documents.expires", { date: driver.motValid })
        : t("driver.documents.valid"),
      expired: isPast(driver.motValid),
    },
    {
      icon: "route" as const,
      label: t("driver.documents.permit"),
      value: driver.permitExpiry
        ? t("driver.documents.expires", { date: driver.permitExpiry })
        : t("driver.documents.valid"),
      expired: isPast(driver.permitExpiry),
    },
    {
      icon: "badge" as const,
      label: t("driver.documents.licence"),
      value: driver.licenceValid
        ? t("driver.documents.expires", { date: driver.licenceValid })
        : t("driver.documents.valid"),
      expired: isPast(driver.licenceValid),
    },
    {
      icon: "fingerprint" as const,
      label: t("driver.documents.tazkira"),
      value: driver.tazkiraNo ?? "—",
      expired: false,
    },
  ];

  return (
    <>
      <DriverSectionLabel label={t("driver.documents.heading")} />
      <Card className="py-0 px-4">
        {rows.map((row, index) => (
          <View key={row.label}>
            <DriverProfileRow
              icon={row.icon}
              tone={row.expired ? "red" : "slate"}
              title={row.label}
              value={row.value}
              valueTone={row.expired ? "error" : "success"}
            />
            {index < rows.length - 1 ? <DriverDivider /> : null}
          </View>
        ))}
      </Card>
    </>
  );
}

function isPast(date?: string) {
  if (!date) return false;
  const parsed = Date.parse(date);
  return Number.isFinite(parsed) && parsed < Date.now();
}
