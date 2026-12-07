import { useTranslation } from "react-i18next";

import { Card } from "@/components/ui/Card";
import type { Driver } from "@/lib/api/types";
import { DriverDivider, DriverProfileRow, DriverSectionLabel } from "./DriverProfileRow";

export function DriverProfileVehicleCard({ driver }: { driver: Driver }) {
  const { t } = useTranslation();
  const duty = driver.online
    ? driver.status === "on-road"
      ? t("driver.duty.onRoad")
      : t("driver.duty.available")
    : t("driver.duty.off");

  return (
    <>
      <DriverSectionLabel label={t("driver.assignedVehicle")} />
      <Card className="py-0 px-4">
        <DriverProfileRow
          icon="directions-car"
          tone="blue"
          title={driver.vehicleModel}
          subtitle={t("driver.vehicleSpecsPlain", {
            plate: driver.plate,
            color: driver.vehicleColor ?? "—",
          })}
          value={duty}
          valueTone={driver.online ? "success" : "default"}
        />
        <DriverDivider />
        <DriverProfileRow
          icon="build"
          tone="amber"
          title={t("driver.nextService")}
          value={t("driver.nextServiceValue", {
            km: (driver.nextServiceKm ?? 0).toLocaleString("en-US"),
          })}
        />
        <DriverDivider />
        <DriverProfileRow
          icon="verified-user"
          tone="green"
          title={t("driver.motInspection")}
          value={t("driver.motValue", { date: driver.motValid ?? "—" })}
        />
      </Card>
    </>
  );
}
