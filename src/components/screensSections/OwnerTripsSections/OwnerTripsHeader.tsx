import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Text, View } from "react-native";

import { OwnerSettingsButton } from "@/components/owner/OwnerSettingsButton";
import { HeaderIcon } from "@/components/ui/HeaderIcon";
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
        <Image
          source={require("@/assets/images/icon.png")}
          style={{ width: 36, height: 36, borderRadius: 9 }}
          contentFit="cover"
        />
        <View>
          <Text className="text-lg font-bold text-text">Express Highway</Text>
          <RoleMenu variant="subtle" />
        </View>
      </View>
      <View className="flex-row items-center gap-1">
        <OwnerSettingsButton />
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
