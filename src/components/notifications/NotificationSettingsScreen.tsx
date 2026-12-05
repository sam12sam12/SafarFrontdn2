import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { PreferenceList } from "@/components/screensSections/NotificationSettingsSections/PreferenceList";
import { AppHeader } from "@/components/ui/AppHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen } from "@/components/ui/Screen";
import { Skeleton } from "@/components/ui/Skeleton";
import { showToast } from "@/components/ui/Toast";
import {
  useNotificationPreferencesQuery,
  useUpdateNotificationPreferencesMutation,
} from "@/lib/queries/notificationPreferencesQueries";

export function NotificationSettingsScreen() {
  const { t } = useTranslation();
  const query = useNotificationPreferencesQuery();
  const update = useUpdateNotificationPreferencesMutation();

  const header = (
    <AppHeader title={t("notifications.settingsTitle")} subtitle={t("notifications.settingsSubtitle")} />
  );

  if (query.isError) {
    return (
      <Screen header={header}>
        <View className="pt-6">
          <EmptyState
            icon="lock-outline"
            title={t("notifications.settingsTitle")}
            description={t("notifications.settingsSignIn")}
            position="top"
          />
        </View>
      </Screen>
    );
  }

  if (query.isLoading || !query.data) {
    return (
      <Screen header={header}>
        <View className="px-4 gap-3">
          <Skeleton className="h-16 rounded-lg" />
          <Skeleton className="h-64 rounded-lg" />
        </View>
      </Screen>
    );
  }

  return (
    <Screen header={header} contentClassName="pb-10">
      <PreferenceList
        preferences={query.data}
        disabled={update.isPending}
        onChange={(patch) =>
          update.mutate(patch, {
            onError: () => showToast("error", t("notifications.saveError"), ""),
          })
        }
      />
    </Screen>
  );
}
