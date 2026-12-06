import Constants from "expo-constants";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { DriverProfileHelpCard } from "@/components/screensSections/DriverProfileSections/DriverProfileHelpCard";
import { AppButton } from "@/components/ui/AppButton";
import { AppHeader } from "@/components/ui/AppHeader";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { Screen } from "@/components/ui/Screen";
import { useAuth } from "@/hooks/useAuth";
import { useProfileQuery } from "@/lib/queries/statsQueries";

export default function OwnerSettingsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { signOut } = useAuth();
  const profile = useProfileQuery();

  return (
    <Screen contentClassName="pb-10" header={<AppHeader title={t("owner.settingsTitle")} subtitle={t("owner.settingsSubtitle")} />}>
      <View className="px-4">
        <Card className="flex-row items-center gap-3">
          <Avatar
            initials={profile.data?.initials ?? "—"}
            photo={profile.data?.avatarUrl ? { uri: profile.data.avatarUrl } : undefined}
            size="lg"
          />
          <View className="flex-1">
            <Text className="text-lg font-bold text-text" numberOfLines={1}>
              {profile.data?.name ?? t("owner.agencyAccount")}
            </Text>
            <Text className="text-sm text-secText" numberOfLines={1}>
              {profile.data?.email ?? "—"}
            </Text>
            <Text className="text-2xs text-muted mt-0.5">
              {profile.data?.phone ?? t("owner.agencyPortal")}
            </Text>
          </View>
        </Card>

        <DriverProfileHelpCard
          title={t("owner.settingsHelp")}
          rows={[
            {
              icon: "notifications-none",
              label: t("notifications.settingsTitle"),
              sub: t("owner.settingsNotificationsSub"),
              onPress: () => router.push("/notification-settings"),
            },
            {
              icon: "admin-panel-settings",
              label: t("owner.adminsTitle"),
              sub: t("owner.settingsAdminsSub"),
              onPress: () => router.push("/owner/admins"),
            },
            {
              icon: "forum",
              label: t("owner.chat.title"),
              sub: t("owner.settingsChatsSub"),
              onPress: () => router.dismissTo("/owner/chats"),
            },
            {
              icon: "support-agent",
              label: t("support.title"),
              sub: t("owner.settingsSupportSub"),
              onPress: () => router.push("/owner/support"),
            },
            {
              icon: "policy",
              label: t("policies.title"),
              sub: t("owner.settingsPoliciesSub"),
              onPress: () => router.push("/owner/policies"),
            },
          ]}
        />

        <AppButton
          label={t("owner.signOut")}
          variant="danger"
          icon="logout"
          iconPosition="left"
          className="mt-4"
          onPress={async () => {
            await signOut();
            router.replace("/");
          }}
        />

        <Text className="text-2xs text-muted text-center mt-3">
          {t("owner.version", {
            version: Constants.expoConfig?.version ?? "—",
            build:
              Constants.expoConfig?.ios?.buildNumber ??
              Constants.expoConfig?.android?.versionCode ??
              "—",
          })}
        </Text>
      </View>
    </Screen>
  );
}
