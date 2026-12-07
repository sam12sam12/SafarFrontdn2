import { useTranslation } from "react-i18next";

import { Card } from "@/components/ui/Card";
import type { Driver } from "@/lib/api/types";
import { DriverDivider, DriverProfileRow, DriverSectionLabel } from "./DriverProfileRow";

/** Phone, base and the person to call — plain values, no destination. */
export function DriverProfileDetailsCard({ driver }: { driver: Driver }) {
  const { t } = useTranslation();

  return (
    <>
      <DriverSectionLabel label={t("driver.chauffeurDetails")} />
      <Card className="py-0 px-4">
        <DriverProfileRow
          icon="smartphone"
          tone="blue"
          title={t("driver.primaryMobile")}
          value={driver.phone}
        />
        <DriverDivider />
        <DriverProfileRow
          icon="location-on"
          tone="slate"
          title={t("driver.homeBase")}
          value={driver.homeTerminal}
        />
        <DriverDivider />
        <DriverProfileRow
          icon="emergency"
          tone="red"
          title={t("driver.emergency")}
          value={driver.emergencyContact}
        />
      </Card>
    </>
  );
}
