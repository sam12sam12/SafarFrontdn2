import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { OwnerChatRow } from "@/components/owner/OwnerChatRow";
import { AppHeader } from "@/components/ui/AppHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field } from "@/components/ui/Field";
import { Screen } from "@/components/ui/Screen";
import { ScreenList } from "@/components/ui/ScreenList";
import { Skeleton } from "@/components/ui/Skeleton";
import { useSupportConversationsQuery } from "@/lib/queries/supportQueries";

/** The passenger inbox, WhatsApp-style: one full-width row per person with the
 * last message, its time and the unread count. Tapping opens the thread. */
export default function OwnerChatsScreen() {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const conversationsQuery = useSupportConversationsQuery();

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    const rows = conversationsQuery.data ?? [];
    if (!term) return rows;
    return rows.filter(
      (thread) =>
        (thread.passengerName ?? "").toLowerCase().includes(term) ||
        thread.topic.toLowerCase().includes(term) ||
        (thread.lastMessage?.preview ?? "").toLowerCase().includes(term) ||
        thread.messages.some((message) => message.text.toLowerCase().includes(term)),
    );
  }, [conversationsQuery.data, search]);

  const header = (
    <View className="bg-card border-b border-secBorder pb-2.5">
      <AppHeader
        title={t("owner.chat.title")}
        subtitle={t("owner.chat.subtitle")}
        showBack={false}
        className="mb-2.5 border-b-0 pb-0"
      />
      <View className="px-4">
        <Field
          icon="search"
          placeholder={t("owner.chat.searchPlaceholder")}
          value={search}
          onChangeText={setSearch}
        />
      </View>
    </View>
  );

  if (conversationsQuery.isError) {
    return (
      <Screen background="bg-card" contentClassName="pb-8" header={header}>
        <EmptyState
          icon="cloud-off"
          title={t("common.loadFailedTitle")}
          description={t("common.loadFailedBody")}
          actionLabel={t("common.retry")}
          onAction={() => conversationsQuery.refetch()}
        />
      </Screen>
    );
  }

  if (conversationsQuery.isLoading) {
    return (
      <Screen background="bg-card" contentClassName="pb-8" header={header}>
        {[0, 1, 2, 3].map((key) => (
          <View
            key={key}
            className="flex-row items-center gap-3 bg-card px-4 py-2.5 border-b border-secBorder"
          >
            <Skeleton className="w-12 h-12 rounded-full" />
            <View className="flex-1 gap-1.5">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-48" />
            </View>
          </View>
        ))}
      </Screen>
    );
  }

  return (
    <ScreenList
      scrollKey={search}
      background="bg-card"
      header={header}
      data={filtered}
      keyExtractor={(conversation) => conversation.id}
      contentContainerClassName="pb-8"
      empty={
        <EmptyState
          icon="forum"
          title={search.trim() ? t("support.noResults") : t("owner.chat.empty")}
          description={search.trim() ? undefined : t("owner.chat.emptyBody")}
        />
      }
      renderItem={({ item }) => <OwnerChatRow conversation={item} />}
    />
  );
}
