import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Card } from "@/components/ui/Card";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import { Section } from "@/components/ui/Section";
import { showToast } from "@/components/ui/Toast";
import { callPhone } from "@/lib/actions";
import type { Driver } from "@/lib/api/types";
import { colors } from "@/utils/theme";

export function DriverContactCard({ driver }: { driver: Driver }) {
  const { t } = useTranslation();

  return (
    <Section title={t("driverDetails.contact")}>
      <Card className="py-0 px-4">
        <InfoRow
          icon="phone"
          tone="bg-primarySoft"
          color={colors.primary}
          label={t("driverDetails.phone")}
          value={driver.phone}
          onPress={async () => {
            if (await callPhone(driver.phone)) return;
            showToast("info", t("common.callDriver"), t("ticket.noDriverPhone"));
          }}
        />
        <Divider />
        <InfoRow
          icon="place"
          tone="bg-primarySoft"
          color={colors.primary}
          label={t("driverDetails.base")}
          value={t(`common.${driver.base.toLowerCase()}`)}
        />
        <Divider />
        <InfoRow
          icon="home-work"
          tone="bg-disable"
          color={colors.secText}
          label={t("driverDetails.terminal")}
          value={driver.homeTerminal}
        />
      </Card>
    </Section>
  );
}

function InfoRow({
  icon,
  tone,
  color,
  label,
  value,
  onPress,
}: {
  icon: IconName;
  tone: string;
  color: string;
  label: string;
  value: string;
  onPress?: () => void;
}) {
  return (
    <Ripple
      onPress={onPress}
      accessibilityLabel={onPress ? `${label}: ${value}` : undefined}
      className="flex-row items-center gap-3 py-3.5"
    >
      <View className={`w-9 h-9 rounded-full items-center justify-center ${tone}`}>
        <Icon name={icon} size={17} color={color} />
      </View>
      <Text className="text-base text-secText flex-1">{label}</Text>
      <Text className="text-base-lg font-semibold text-text text-right" numberOfLines={1}>
        {value}
      </Text>
    </Ripple>
  );
}

function Divider() {
  return <View className="h-[1px] bg-secBorder ms-12" />;
}
