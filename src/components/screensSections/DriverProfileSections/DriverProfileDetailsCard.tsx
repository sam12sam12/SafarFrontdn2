import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { Card } from "@/components/ui/Card";
import type { Driver } from "@/lib/api/types";

export function DriverProfileDetailsCard({ driver }: { driver: Driver }) {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <Card className="mt-3">
      <View className="flex-row items-center justify-between gap-2">
        <Text className="text-2xs font-bold uppercase tracking-[1px] text-muted">
          {t("driver.chauffeurDetails")}
        </Text>
        <AppButton
          label={t("driver.editProfile")}
          variant="text"
          size="xs"
          icon="edit"
          iconPosition="left"
          onPress={() => router.push("/driver/edit-profile")}
        />
      </View>
      <InfoRow label={t("driver.primaryMobile")} value={driver.phone} />
      <View className="h-[1px] bg-secBorder" />
      <InfoRow label={t("driver.homeBase")} value={driver.homeTerminal} />
      <View className="h-[1px] bg-secBorder" />
      <InfoRow label={t("driver.emergency")} value={driver.emergencyContact} />
    </Card>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row items-center justify-between gap-3 py-3">
      <Text className="text-xs text-secText flex-1">{label}</Text>
      <Text className="text-xs font-semibold text-text text-right flex-1" numberOfLines={2}>
        {value}
      </Text>
    </View>
  );
}
