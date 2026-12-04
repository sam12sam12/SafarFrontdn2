import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { SupportConversationCard } from "@/components/passenger/support/SupportConversationCard";
import { AppHeader } from "@/components/ui/AppHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field } from "@/components/ui/Field";
import { Screen } from "@/components/ui/Screen";
import { ScreenList } from "@/components/ui/ScreenList";
import { Skeleton } from "@/components/ui/Skeleton";
import { useSupportConversationsQuery } from "@/lib/queries/supportQueries";

/** Everything passengers have asked, newest first, with the unread count per
 * thread. A tap opens the conversation; replying there sends the message back
 * into the passenger's own support chat. */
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
        thread.messages.some((message) => message.text.toLowerCase().includes(term)),
    );
  }, [conversationsQuery.data, search]);

  const header = (
    <AppHeader title={t("owner.chat.title")} subtitle={t("owner.chat.subtitle")} showBack={false} />
  );

  if (conversationsQuery.isLoading) {
    return (
      <Screen contentClassName="pb-8" header={header}>
        <View className="px-4 mb-3">
          <Field
            icon="search"
            placeholder={t("owner.chat.searchPlaceholder")}
            value={search}
            onChangeText={setSearch}
          />
        </View>
        <View className="px-4 gap-2.5">
          {[0, 1, 2, 3].map((key) => (
            <Skeleton key={key} className="h-20 rounded-lg" />
          ))}
        </View>
      </Screen>
    );
  }

  return (
    <ScreenList
      header={header}
      data={filtered}
      keyExtractor={(conversation) => conversation.id}
      itemGap={10}
      contentContainerClassName="px-4 pb-8"
      listHeader={
        <View className="mb-3">
          <Field
            icon="search"
            placeholder={t("owner.chat.searchPlaceholder")}
            value={search}
            onChangeText={setSearch}
          />
        </View>
      }
      empty={
        <EmptyState
          icon="forum"
          title={search.trim() ? t("support.noResults") : t("owner.chat.empty")}
          description={search.trim() ? undefined : t("owner.chat.emptyBody")}
        />
      }
      renderItem={({ item }) => (
        <View>
          <View className="flex-row items-center justify-between px-1 mb-1">
            <Text className="text-2xs font-bold text-secText uppercase tracking-wide">
              {item.passengerName ?? t("owner.chat.passenger")}
            </Text>
            {(item.unreadForOwner ?? 0) > 0 ? (
              <View className="min-w-5 h-5 px-1.5 rounded-full bg-error items-center justify-center">
                <Text className="text-2xs font-bold text-onPrimary">{item.unreadForOwner}</Text>
              </View>
            ) : null}
          </View>
          <SupportConversationCard conversation={item} href={`/owner/chat/${item.id}`} />
        </View>
      )}
    />
  );
}
