import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Card } from "@/components/ui/Card";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import { colors } from "@/utils/theme";

type Row = { icon: IconName; label: string; sub: string; onPress: () => void };

/** Support, policies, reviews and the statement — real destinations, never
 * placeholder toasts. */
export function DriverProfileHelpCard({ rows, title }: { rows: Row[]; title?: string }) {
  const { t } = useTranslation();

  return (
    <Card className="mt-3">
      <Text className="text-2xs font-bold uppercase tracking-[1px] text-muted">
        {title ?? t("driver.sections.help")}
      </Text>
      {rows.map((row, index) => (
        <View key={row.label}>
          <Ripple
            onPress={row.onPress}
            accessibilityLabel={row.label}
            className="flex-row items-center gap-3 py-3"
          >
            <View className="w-8 h-8 rounded-full bg-primarySoft items-center justify-center">
              <Icon name={row.icon} size={16} color={colors.primary} />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-semibold text-text">{row.label}</Text>
              <Text className="text-2xs text-muted mt-0.5">{row.sub}</Text>
            </View>
            <Icon name="chevron-right" size={16} color={colors.muted} />
          </Ripple>
          {index < rows.length - 1 ? <View className="h-[1px] bg-secBorder ml-11" /> : null}
        </View>
      ))}
    </Card>
  );
}

export type DriverProfileHelpRows = Row[];
