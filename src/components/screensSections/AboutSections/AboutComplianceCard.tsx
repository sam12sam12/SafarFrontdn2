import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { Card } from "@/components/ui/Card";
import { Icon, type IconName } from "@/components/ui/Icon";
import { colors } from "@/utils/theme";

export function AboutComplianceCard() {
  const { t } = useTranslation();

  const COMPLIANCE = [
    { icon: "badge" as IconName, title: t("about.nsiaTitle"), body: t("about.nsiaBody") },
    { icon: "assignment" as IconName, title: t("about.permitTitle"), body: t("about.permitBody") },
    { icon: "emergency" as IconName, title: t("about.radioTitle"), body: t("about.radioBody") },
  ];

  return (
    <Card className="gap-3">
      {COMPLIANCE.map((item, index) => (
        <View key={item.title}>
          <View className="flex-row items-center gap-3">
            <View className="w-9 h-9 rounded-base bg-primarySoft items-center justify-center">
              <Icon name={item.icon} size={18} color={colors.primary} />
            </View>
            <View className="flex-1">
              <Text className="text-base-lg font-semibold text-text">{item.title}</Text>
              <Text className="text-sm text-secText mt-0.5">{item.body}</Text>
            </View>
            <Icon name="check-circle" size={18} color={colors.primary} />
          </View>
          {index < COMPLIANCE.length - 1 ? <View className="h-[1px] bg-secBorder mt-3" /> : null}
        </View>
      ))}
    </Card>
  );
}

export function AboutConnectCard() {
  const { t } = useTranslation();
  const router = useRouter();

  const channels = [
    { icon: "chat" as IconName, title: t("support.whatsapp"), detail: t("support.whatsappDetail") },
    { icon: "send" as IconName, title: t("support.telegram"), detail: t("about.telegramFeed") },
    { icon: "public" as IconName, title: t("support.facebook"), detail: t("about.facebookHandle") },
    {
      icon: "business-center" as IconName,
      title: t("support.corporate"),
      detail: t("about.corporateFeed"),
    },
  ];

  return (
    <Card>
      <View className="flex-row items-start justify-between">
        <View className="flex-row items-center gap-2 flex-1">
          <Icon name="campaign" size={20} color={colors.primary} />
          <Text className="text-lg font-bold text-text">{t("about.connectTitle")}</Text>
        </View>
        <Text className="text-2xs font-bold uppercase tracking-[1px] text-primary text-right">
          {t("about.connectBadge")}
        </Text>
      </View>

      <Text className="text-base text-secText leading-6 mt-3">{t("about.connectBody")}</Text>

      {/* Handles are informational until the agency supplies real profile
          URLs; the in-app support desk is the one working channel. */}
      <View className="flex-row flex-wrap gap-2 mt-3">
        {channels.map((channel) => (
          <View
            key={channel.title}
            className="flex-row items-center gap-2 rounded-full bg-elevated border border-border px-3 py-2"
          >
            <Icon name={channel.icon} size={15} color={colors.primary} />
            <View>
              <Text className="text-sm font-semibold text-text">{channel.title}</Text>
              <Text className="text-2xs text-muted">{channel.detail}</Text>
            </View>
          </View>
        ))}
      </View>

      <AppButton
        className="mt-3"
        label={t("about.contactSupport")}
        variant="secondary"
        size="sm"
        icon="support-agent"
        iconPosition="left"
        onPress={() => router.dismissTo("/passenger/support")}
      />
    </Card>
  );
}
