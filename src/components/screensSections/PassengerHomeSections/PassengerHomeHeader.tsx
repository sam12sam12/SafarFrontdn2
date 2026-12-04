import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { HeaderIcon } from "@/components/ui/HeaderIcon";
import { Icon } from "@/components/ui/Icon";
import { useUnreadCountQuery } from "@/lib/queries/notificationsQueries";

/** Brand bar with the passenger's notification bell. */
export function PassengerHomeHeader() {
  const router = useRouter();
  const { t } = useTranslation();
  const { count: unread } = useUnreadCountQuery("passenger");

  return (
    <View
      className="bg-card border-b border-border px-4 pb-3 flex-row items-center justify-between"
      style={{ paddingTop: 6 }}
    >
      <View className="flex-row items-center gap-2.5">
        <View className="w-9 h-9 rounded-lg bg-primarySolid items-center justify-center">
          <Icon name="route" size={20} color="#FFFFFF" />
        </View>
        <Text className="text-lg font-bold text-text">Express Highway</Text>
      </View>
      <HeaderIcon
        icon="notifications-none"
        accessibilityLabel={t("notifications.title")}
        badge={unread > 0}
        onPress={() => router.push("/passenger/notifications")}
      />
    </View>
  );
}
