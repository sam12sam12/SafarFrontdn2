import { FlashList } from "@shopify/flash-list";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { SupportConversationCard } from "@/components/passenger/support/SupportConversationCard";
import { AppButton } from "@/components/ui/AppButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field } from "@/components/ui/Field";
import { Section } from "@/components/ui/Section";
import { Skeleton } from "@/components/ui/Skeleton";
import { useSupportConversationsQuery } from "@/lib/queries/supportQueries";

type Props = {
  onOpenConversation: (id: string) => void;
  onStartNew: () => void;
};

/** The passenger's own threads, with a local search over topic and messages. */
export function SupportConversationsPanel({ onOpenConversation, onStartNew }: Props) {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const conversationsQuery = useSupportConversationsQuery();

  const threads = useMemo(() => conversationsQuery.data ?? [], [conversationsQuery.data]);
  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return threads;
    return threads.filter(
      (thread) =>
        thread.topic.toLowerCase().includes(term) ||
        (thread.lastMessage?.preview ?? "").toLowerCase().includes(term) ||
        thread.messages.some((message) => message.text.toLowerCase().includes(term)),
    );
  }, [threads, search]);

  return (
    <View className="flex-1">
      <View className="px-4">
        <Text className="text-2xl font-bold text-text">{t("support.conversationsTitle")}</Text>
        <Text className="text-base text-secText mt-1 mb-3 leading-5">
          {t("support.conversationsSubtitle")}
        </Text>
        <Field
          icon="search"
          placeholder={t("support.searchPlaceholder")}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <View className="flex-1 mt-4">
        {conversationsQuery.isLoading ? (
          <View className="px-4 gap-2.5">
            {[0, 1, 2].map((key) => (
              <Skeleton key={key} className="h-20 rounded-lg" />
            ))}
          </View>
        ) : (
          <FlashList
            data={filtered}
            keyExtractor={(conversation) => conversation.id}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerClassName="px-4 pb-6"
            ItemSeparatorComponent={ThreadGap}
            ListHeaderComponent={<Section title={t("support.previous")} className="mt-0 mb-1" />}
            ListEmptyComponent={
              <EmptyState
                icon={search.trim() ? "search-off" : "chat-bubble-outline"}
                title={search.trim() ? t("support.noResults") : t("support.emptyTitle")}
                description={search.trim() ? undefined : t("support.emptyBody")}
              />
            }
            renderItem={({ item }) => (
              <SupportConversationCard
                conversation={item}
                viewer="user"
                onPress={() => onOpenConversation(item.id)}
              />
            )}
          />
        )}
      </View>

      <View className="px-4 py-3 border-t border-border bg-card">
        <AppButton
          label={t("support.newQuestion")}
          icon="edit"
          iconPosition="left"
          onPress={onStartNew}
        />
      </View>
    </View>
  );
}

function ThreadGap() {
  return <View className="h-2.5" />;
}
