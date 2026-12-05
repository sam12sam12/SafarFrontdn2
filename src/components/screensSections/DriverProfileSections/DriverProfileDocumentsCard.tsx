import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import type { Driver } from "@/lib/api/types";
import { colors } from "@/utils/theme";

type DocumentRow = { label: string; value: string; expired?: boolean };

/** The driver's own compliance record — the same fields dispatch sees. */
export function DriverProfileDocumentsCard({ driver }: { driver: Driver }) {
  const { t } = useTranslation();

  const rows: DocumentRow[] = [
    {
      label: t("driver.documents.mot"),
      value: driver.motValid
        ? t("driver.documents.expires", { date: driver.motValid })
        : t("driver.documents.valid"),
      expired: isPast(driver.motValid),
    },
    {
      label: t("driver.documents.permit"),
      value: driver.permitExpiry
        ? t("driver.documents.expires", { date: driver.permitExpiry })
        : t("driver.documents.valid"),
      expired: isPast(driver.permitExpiry),
    },
    {
      label: t("driver.documents.licence"),
      value: driver.licenceValid
        ? t("driver.documents.expires", { date: driver.licenceValid })
        : t("driver.documents.valid"),
      expired: isPast(driver.licenceValid),
    },
    {
      label: t("driver.documents.tazkira"),
      value: driver.tazkiraNo ?? "—",
    },
  ];

  return (
    <Card className="mt-3">
      <Text className="text-2xs font-bold uppercase tracking-[1px] text-muted">
        {t("driver.documents.heading")}
      </Text>
      {rows.map((row, index) => (
        <View key={row.label}>
          <View className="flex-row items-center justify-between gap-3 py-2.5">
            <Text className="text-xs text-secText flex-1">{row.label}</Text>
            <View className="flex-row items-center gap-1.5 flex-1 justify-end">
              {row.expired ? (
                <Icon name="warning" size={13} color={colors.error} />
              ) : null}
              <Text
                className={`text-xs font-semibold text-right ${row.expired ? "text-error" : "text-text"}`}
                numberOfLines={2}
              >
                {row.value}
              </Text>
            </View>
          </View>
          {index < rows.length - 1 ? <View className="h-[1px] bg-secBorder" /> : null}
        </View>
      ))}
    </Card>
  );
}

function isPast(date?: string) {
  if (!date) return false;
  const parsed = Date.parse(date);
  return Number.isFinite(parsed) && parsed < Date.now();
}
