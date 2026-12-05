import { useRouter } from "expo-router";
import { Text, View } from "react-native";

import { HeaderIcon } from "@/components/ui/HeaderIcon";
import { Icon } from "@/components/ui/Icon";
import { RoleMenu } from "@/components/ui/RoleMenu";
import type { useOwnerTripsBoard } from "@/hooks/useOwnerTripsBoard";

/** Agency identity, search toggle and the notifications bell. */
export function OwnerTripsHeader({ board }: { board: ReturnType<typeof useOwnerTripsBoard> }) {
  const router = useRouter();
  const { t, unread, searchOpen, setSearchOpen } = board;

  return (
    <View
      className="bg-card border-b border-border px-4 pb-3 flex-row items-center justify-between"
      style={{ paddingTop: 6 }}
    >
      <View className="flex-row items-center gap-2.5">
        <View className="w-9 h-9 rounded-lg bg-primarySolid items-center justify-center">
          <Icon name="route" size={20} color="#FFFFFF" />
        </View>
        <View>
          <Text className="text-lg font-bold text-text">Express Highway</Text>
          <RoleMenu variant="subtle" />
        </View>
      </View>
      <View className="flex-row items-center gap-1">
        <HeaderIcon
          icon="admin-panel-settings"
          accessibilityLabel={t("owner.adminsTitle")}
          onPress={() => router.push("/owner/admins")}
        />
        <HeaderIcon
          icon="search"
          accessibilityLabel={t("owner.searchTrips")}
          onPress={() => setSearchOpen(!searchOpen)}
        />
        <HeaderIcon
          icon="notifications-none"
          accessibilityLabel={t("notifications.title")}
          badge={unread > 0}
          onPress={() => router.push("/owner/notifications")}
        />
      </View>
    </View>
  );
}
