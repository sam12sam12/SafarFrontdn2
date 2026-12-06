import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { AppHeader } from "@/components/ui/AppHeader";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterChips } from "@/components/ui/FilterChips";
import { HeaderIcon } from "@/components/ui/HeaderIcon";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import { Screen } from "@/components/ui/Screen";
import { ScreenList } from "@/components/ui/ScreenList";
import { Skeleton } from "@/components/ui/Skeleton";
import { showToast } from "@/components/ui/Toast";
import {
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
  useNotificationsQuery,
} from "@/lib/queries/notificationsQueries";
import type { AppNotification, NotificationRole, NotificationTone } from "@/lib/api/types";
import { formatRelativeDateTime, isToday } from "@/lib/dates";
import { routeNotification } from "@/lib/push/routeNotification";
import { cn } from "@/utils/cn";
import { colors } from "@/utils/theme";

const TONE: Record<NotificationTone, { bg: string; color: string }> = {
  primary: { bg: "bg-primarySoft", color: colors.primary },
  success: { bg: "bg-successSoft", color: colors.success },
  warning: { bg: "bg-warningSoft", color: colors.warning },
  error: { bg: "bg-errorSoft", color: colors.error },
  slate: { bg: "bg-disable", color: colors.secText },
};

/** Today/Earlier become real list rows, so the whole feed — headings included —
 * is one virtualized list instead of two nested `.map()` sections. */
type Row =
  | { kind: "header"; id: string; title: string }
  | { kind: "item"; id: string; item: AppNotification };

export function NotificationsScreen({ role }: { role: NotificationRole }) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const query = useNotificationsQuery(role);
  const markAll = useMarkAllNotificationsReadMutation();
  const markRead = useMarkNotificationReadMutation(role);

  const items = useMemo(() => query.data ?? [], [query.data]);
  const unread = items.filter((item) => !item.read).length;
  const [filter, setFilter] = useState<"all" | "booking" | "trip" | "support" | "system">("all");

  const filters = [
    { label: t("notifications.filterAll"), value: "all" as const },
    { label: t("notifications.filterBookings"), value: "booking" as const },
    { label: t("notifications.filterTrips"), value: "trip" as const },
    { label: t("notifications.filterSupport"), value: "support" as const },
    { label: t("notifications.filterSystem"), value: "system" as const },
  ];

  const filtered = useMemo(
    () =>
      filter === "all"
        ? items
        : items.filter((item) =>
            filter === "system"
              ? !/^(booking|trip|support)/.test(item.type)
              : item.type.startsWith(filter),
          ),
    [items, filter],
  );

  const rows = useMemo<Row[]>(() => {
    const today = filtered.filter((item) => isToday(item.at.slice(0, 10)));
    const earlier = filtered.filter((item) => !isToday(item.at.slice(0, 10)));
    const out: Row[] = [];

    if (today.length > 0) {
      out.push({ kind: "header", id: "today", title: t("notifications.today") });
      for (const item of today) out.push({ kind: "item", id: item.id, item });
    }
    if (earlier.length > 0) {
      out.push({ kind: "header", id: "earlier", title: t("notifications.earlier") });
      for (const item of earlier) out.push({ kind: "item", id: item.id, item });
    }

    return out;
  }, [filtered, t]);

  const header = (
    <>
      <AppHeader
        title={t("notifications.title")}
        subtitle={unread > 0 ? t("notifications.unread", { count: unread }) : undefined}
        right={
          <View className="flex-row items-center gap-1">
            {unread > 0 ? (
              <AppButton
                label={t("notifications.markAllRead")}
                onPress={() => {
                  markAll.mutate();
                  showToast("success", t("notifications.allReadToast"), t("notifications.allReadToastBody"));
                }}
                variant="ghost"
                size="xs"
                pill
                icon="done-all"
                iconPosition="left"
              />
            ) : null}
            <HeaderIcon
              icon="settings"
              accessibilityLabel={t("notifications.settingsTitle")}
              onPress={() => router.push("/notification-settings")}
            />
          </View>
        }
      />
      <View className="pl-4 mb-3">
        <FilterChips
          options={filters}
          value={filter}
          onChange={(value) => setFilter(value as typeof filter)}
        />
      </View>
    </>
  );

  if (query.isLoading) {
    return (
      <Screen contentClassName="pb-8" header={header}>
        <View className="px-4 pt-4 gap-3">
          {[0, 1, 2].map((key) => (
            <Skeleton key={key} className="h-20 rounded-lg" />
          ))}
        </View>
      </Screen>
    );
  }

  return (
    <ScreenList<Row>
      scrollKey={filter}
      header={header}
      data={rows}
      keyExtractor={(row) => row.id}
      getItemType={(row) => row.kind}
      contentContainerClassName="px-4 pb-8"
      empty={
        <View className="pt-6">
          <EmptyState
            icon="notifications-none"
            title={t("notifications.emptyTitle")}
            description={t("notifications.emptyMessage")}
            position="top"
          />
        </View>
      }
      renderItem={({ item }) =>
        item.kind === "header" ? (
          <Text className="text-xl font-bold text-text mt-6 mb-3">{item.title}</Text>
        ) : (
          <View className="mb-3">
            <NotificationRow
              item={item.item}
              lng={i18n.language}
              onPress={() => {
                markRead.mutate(item.item.id);
                routeNotification(router, {
                  ...item.item.data,
                  type: item.item.type,
                });
              }}
            />
          </View>
        )
      }
      refreshing={query.isRefetching}
      onRefresh={() => query.refetch()}
    />
  );
}

function NotificationRow({
  item,
  lng,
  onPress,
}: {
  item: AppNotification;
  lng: string;
  onPress: () => void;
}) {
  const tone = TONE[item.tone];
  return (
    <Ripple onPress={onPress} accessibilityLabel={item.title}>
      <Card className={cn("flex-row gap-3 p-3.5", !item.read && "border-primaryBorder bg-primarySoft/30")}>
        <View className={cn("w-11 h-11 rounded-full items-center justify-center", tone.bg)}>
          <Icon name={item.icon as IconName} size={20} color={tone.color} />
        </View>
        <View className="flex-1">
          <View className="flex-row items-center justify-between gap-2">
            <Text className="text-base-lg font-bold text-text flex-1" numberOfLines={1}>
              {item.title}
            </Text>
            {!item.read ? <View className="w-2 h-2 rounded-full bg-primarySolid" /> : null}
          </View>
          <Text className="text-sm text-secText mt-0.5 leading-5">{item.body}</Text>
          <Text className="text-2xs text-muted mt-1.5">{formatRelativeDateTime(item.at, lng)}</Text>
        </View>
      </Card>
    </Ripple>
  );
}
