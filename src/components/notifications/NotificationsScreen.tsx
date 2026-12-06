import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { AppHeader } from "@/components/ui/AppHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterChips } from "@/components/ui/FilterChips";
import { HeaderIcon } from "@/components/ui/HeaderIcon";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import { Screen } from "@/components/ui/Screen";
import { ScreenList } from "@/components/ui/ScreenList";
import { Skeleton } from "@/components/ui/Skeleton";
import { showToast } from "@/components/ui/Toast";
import type { AppNotification, NotificationRole, NotificationTone } from "@/lib/api/types";
import { formatRelativeDateTime, isToday, isYesterday } from "@/lib/dates";
import { routeNotification } from "@/lib/push/routeNotification";
import {
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
  useNotificationsQuery,
} from "@/lib/queries/notificationsQueries";
import { cn } from "@/utils/cn";
import { colors } from "@/utils/theme";

type Filter = "all" | "booking" | "trip" | "support" | "system";

const TONE: Record<NotificationTone, { bg: string; color: string }> = {
  primary: { bg: "bg-primarySoft", color: colors.primary },
  success: { bg: "bg-successSoft", color: colors.success },
  warning: { bg: "bg-warningSoft", color: colors.warning },
  error: { bg: "bg-errorSoft", color: colors.error },
  slate: { bg: "bg-disable", color: colors.secText },
};

/**
 * Section headings are real rows so the whole inbox — labels included — stays
 * one virtualized list. Items carry `first`/`last` so consecutive notifications
 * draw as one grouped surface with hairline dividers instead of a stack of
 * separate cards.
 */
type Row =
  | { kind: "section"; id: string; title: string; unread: number }
  | { kind: "item"; id: string; item: AppNotification; first: boolean; last: boolean };

export function NotificationsScreen({ role }: { role: NotificationRole }) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const query = useNotificationsQuery(role);
  const markAll = useMarkAllNotificationsReadMutation();
  const markRead = useMarkNotificationReadMutation(role);

  const items = useMemo(() => query.data ?? [], [query.data]);
  const unread = items.filter((item) => !item.read).length;
  const [filter, setFilter] = useState<Filter>("all");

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

  // Today / Yesterday / Earlier: the buckets people actually scan by. Each
  // group is one surface, so a busy week reads as three blocks, not forty cards.
  const rows = useMemo<Row[]>(() => {
    const day = (item: AppNotification) => item.at.slice(0, 10);
    const groups = [
      { id: "today", title: t("notifications.today"), items: filtered.filter((i) => isToday(day(i))) },
      {
        id: "yesterday",
        title: t("notifications.yesterday"),
        items: filtered.filter((i) => isYesterday(day(i))),
      },
      {
        id: "earlier",
        title: t("notifications.earlier"),
        items: filtered.filter((i) => !isToday(day(i)) && !isYesterday(day(i))),
      },
    ].filter((group) => group.items.length > 0);

    const out: Row[] = [];
    for (const group of groups) {
      out.push({
        kind: "section",
        id: `section-${group.id}`,
        title: group.title,
        unread: group.items.filter((item) => !item.read).length,
      });
      group.items.forEach((item, index) => {
        out.push({
          kind: "item",
          id: item.id,
          item,
          first: index === 0,
          last: index === group.items.length - 1,
        });
      });
    }
    return out;
  }, [filtered, t]);

  const markAllRead = () =>
    markAll.mutate(undefined, {
      onSuccess: () =>
        showToast("success", t("notifications.allReadToast"), t("notifications.allReadToastBody")),
    });

  const header = (
    <>
      <AppHeader
        title={t("notifications.title")}
        subtitle={unread > 0 ? t("notifications.unread", { count: unread }) : undefined}
        right={
          <HeaderIcon
            icon="settings"
            accessibilityLabel={t("notifications.settingsTitle")}
            onPress={() => router.push("/notification-settings")}
          />
        }
      />
      <View className="pl-4 pb-2">
        <FilterChips
          options={filters}
          value={filter}
          onChange={(value) => setFilter(value as Filter)}
        />
      </View>
    </>
  );

  if (query.isLoading) {
    return (
      <Screen contentClassName="pb-8" header={header}>
        <View className="px-4 pt-2">
          <Skeleton className="h-3 w-16 rounded-full mb-3" />
          <View className="rounded-lg bg-card border border-border overflow-hidden">
            {[0, 1, 2, 3].map((key) => (
              <View
                key={key}
                className={cn(
                  "flex-row items-center gap-3 px-3.5 py-3",
                  key < 3 && "border-b border-border",
                )}
              >
                <Skeleton className="w-10 h-10 rounded-base" />
                <View className="flex-1 gap-2">
                  <Skeleton className="h-3 w-2/3 rounded-full" />
                  <Skeleton className="h-2.5 w-full rounded-full" />
                </View>
              </View>
            ))}
          </View>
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
      contentContainerClassName="px-4 pb-10"
      empty={
        <View className="pt-8">
          {items.length === 0 ? (
            <EmptyState
              icon="notifications-none"
              title={t("notifications.emptyTitle")}
              description={t("notifications.emptyMessage")}
              position="top"
            />
          ) : (
            <EmptyState
              icon="filter-list"
              title={t("notifications.emptyFilterTitle")}
              description={t("notifications.emptyFilterBody")}
              actionLabel={t("notifications.filterAll")}
              onAction={() => setFilter("all")}
              position="top"
            />
          )}
        </View>
      }
      renderItem={({ item, index }) =>
        item.kind === "section" ? (
          <View
            className={cn(
              "flex-row items-center justify-between pb-2",
              index === 0 ? "pt-1" : "pt-6",
            )}
          >
            <View className="flex-row items-center gap-2">
              <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted">
                {item.title}
              </Text>
              {item.unread > 0 ? (
                <Text className="text-2xs font-semibold text-primary">
                  {t("notifications.unread", { count: item.unread })}
                </Text>
              ) : null}
            </View>

            {/* One quiet action for the whole inbox, where the eye already is. */}
            {index === 0 && unread > 0 ? (
              <Ripple
                onPress={markAllRead}
                disabled={markAll.isPending}
                accessibilityLabel={t("notifications.markAllRead")}
                className="-mr-2 flex-row items-center gap-1 rounded-base px-2 py-1"
              >
                <Icon name="done-all" size={14} color={colors.primary} />
                <Text className="text-xs font-bold text-primary">
                  {t("notifications.markAllRead")}
                </Text>
              </Ripple>
            ) : null}
          </View>
        ) : (
          <NotificationRow
            item={item.item}
            lng={i18n.language}
            first={item.first}
            last={item.last}
            onPress={() => {
              if (!item.item.read) markRead.mutate(item.item.id);
              routeNotification(router, {
                ...item.item.data,
                type: item.item.type,
              });
            }}
          />
        )
      }
      refreshing={query.isRefetching}
      onRefresh={() => query.refetch()}
    />
  );
}

/**
 * One line of the inbox. The row answers "what is this, and do I care?" in a
 * glance: type tile first, then a title that stands on its own, a body clamped
 * to two lines, and the relative time. Unread is one signal — a dot and a
 * heavier title — never a dot plus a tint plus a border.
 */
function NotificationRow({
  item,
  lng,
  first,
  last,
  onPress,
}: {
  item: AppNotification;
  lng: string;
  first: boolean;
  last: boolean;
  onPress: () => void;
}) {
  const tone = TONE[item.tone];

  return (
    <Ripple
      onPress={onPress}
      accessibilityLabel={item.title}
      className={cn(
        "bg-card border-l border-r border-border",
        first && "rounded-t-lg border-t",
        last && "rounded-b-lg border-b",
      )}
    >
      <View className={cn("flex-row gap-3 px-3.5 py-3", !last && "border-b border-border")}>
        <View className={cn("w-10 h-10 rounded-base items-center justify-center", tone.bg)}>
          <Icon name={item.icon as IconName} size={19} color={tone.color} />
        </View>

        <View className="flex-1">
          <View className="flex-row items-center gap-1.5">
            {!item.read ? <View className="w-1.5 h-1.5 rounded-full bg-primarySolid" /> : null}
            <Text
              className={cn("flex-1 text-base-lg text-text", item.read ? "font-semibold" : "font-bold")}
              numberOfLines={1}
            >
              {item.title}
            </Text>
            <Text className="text-2xs text-muted shrink-0">
              {formatRelativeDateTime(item.at, lng)}
            </Text>
          </View>
          <Text
            className={cn("text-sm mt-0.5 leading-5", item.read ? "text-muted" : "text-secText")}
            numberOfLines={2}
          >
            {item.body}
          </Text>
        </View>
      </View>
    </Ripple>
  );
}
