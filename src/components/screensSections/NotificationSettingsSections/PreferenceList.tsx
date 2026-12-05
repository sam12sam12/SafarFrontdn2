import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Card } from "@/components/ui/Card";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Toggle } from "@/components/ui/Toggle";
import type { NotificationPreferences } from "@/lib/api/notificationsPreferencesApi";
import { colors } from "@/utils/theme";

type Category = keyof NotificationPreferences;

const ROWS: { key: Category; icon: IconName; title: string; body: string }[] = [
  { key: "booking", icon: "confirmation-number", title: "bookingTitle", body: "bookingBody" },
  { key: "trip", icon: "local-taxi", title: "tripTitle", body: "tripBody" },
  { key: "chat", icon: "support-agent", title: "chatTitle", body: "chatBody" },
  { key: "payout", icon: "payments", title: "payoutTitle", body: "payoutBody" },
  { key: "system", icon: "campaign", title: "systemTitle", body: "systemBody" },
];

type Props = {
  preferences: NotificationPreferences;
  onChange: (patch: Partial<NotificationPreferences>) => void;
  disabled?: boolean;
};

/** The five switches, one card: each row toggles one push category. The in-app
 * inbox ignores these (it always keeps the row), which the note above says. */
export function PreferenceList({ preferences, onChange, disabled }: Props) {
  const { t } = useTranslation();

  return (
    <View className="px-4">
      <Text className="text-sm text-secText leading-5 mb-4">
        {t("notifications.settingsNote")}
      </Text>

      <Card className="p-0 overflow-hidden">
        {ROWS.map((row, index) => (
          <View
            key={row.key}
            className={
              index === ROWS.length - 1
                ? "flex-row items-center gap-3 px-4 py-3.5"
                : "flex-row items-center gap-3 px-4 py-3.5 border-b border-border"
            }
          >
            <View className="w-10 h-10 rounded-full bg-primarySoft items-center justify-center">
              <Icon name={row.icon} size={19} color={colors.primary} />
            </View>
            <View className="flex-1">
              <Text className="text-base font-bold text-text">
                {t(`notifications.${row.title}`)}
              </Text>
              <Text className="text-xs text-secText mt-0.5 leading-4">
                {t(`notifications.${row.body}`)}
              </Text>
            </View>
            <Toggle
              value={preferences[row.key]}
              onChange={(value) => onChange({ [row.key]: value })}
              disabled={disabled}
              accessibilityLabel={t(`notifications.${row.title}`)}
            />
          </View>
        ))}
      </Card>
    </View>
  );
}
