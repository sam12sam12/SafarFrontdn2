import { usePathname } from "expo-router";
import { Tabs } from "expo-router/js-tabs";
import { useTranslation } from "react-i18next";

import { AppTabBar, type TabItem } from "@/components/ui/AppTabBar";
import { useBookingsQuery } from "@/lib/queries/bookingsQueries";
import { useSupportConversationsQuery } from "@/lib/queries/supportQueries";
import { colors } from "@/utils/theme";

export default function OwnerTabsLayout() {
  const { t } = useTranslation();
  const { data: bookings } = useBookingsQuery("owner");
  const newRequests = (bookings ?? []).filter((booking) => booking.status === "new").length;
  // The badge only needs to be live on the Chats tab; elsewhere a focus
  // refetch is enough and avoids a 5s poll on every other owner screen.
  const pathname = usePathname();
  const { data: supportThreads } = useSupportConversationsQuery({
    live: pathname.startsWith("/owner/chats"),
  });
  const unreadMessages = (supportThreads ?? []).reduce(
    (total, thread) => total + (thread.unreadForOwner ?? 0),
    0,
  );

  const tabs: TabItem[] = [
    { name: "index", label: t("owner.nav.trips"), icon: "local-taxi", activeIcon: "local-taxi" },
    {
      name: "bookings",
      label: t("owner.nav.bookings"),
      icon: "confirmation-number",
      activeIcon: "confirmation-number",
      badge: newRequests || undefined,
    },
    {
      name: "chats",
      label: t("owner.nav.chats"),
      icon: "forum",
      activeIcon: "forum",
      badge: unreadMessages || undefined,
    },
    { name: "drivers", label: t("owner.nav.drivers"), icon: "people-outline", activeIcon: "people" },
    { name: "stats", label: t("owner.nav.stats"), icon: "insert-chart-outlined", activeIcon: "insert-chart" },
  ];

  return (
    <Tabs
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.mainBack } }}
      tabBar={(props) => <AppTabBar {...props} items={tabs} />}
    >
      <Tabs.Screen name="index" options={{ title: t("owner.nav.trips") }} />
      <Tabs.Screen name="bookings" options={{ title: t("owner.nav.bookings") }} />
      <Tabs.Screen name="chats" options={{ title: t("owner.nav.chats") }} />
      <Tabs.Screen name="drivers" options={{ title: t("owner.nav.drivers") }} />
      <Tabs.Screen name="stats" options={{ title: t("owner.nav.stats") }} />
    </Tabs>
  );
}
