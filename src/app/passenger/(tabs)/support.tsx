import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { SupportAskPanel } from "@/components/screensSections/SupportSections/SupportAskPanel";
import { SupportConversationsPanel } from "@/components/screensSections/SupportSections/SupportConversationsPanel";
import { AppHeader } from "@/components/ui/AppHeader";
import { Screen } from "@/components/ui/Screen";
import { Segmented } from "@/components/ui/Segmented";
import { useSupportChat } from "@/hooks/useSupportChat";

type SupportTab = "ask" | "conversations";

/** The support tab is header + tab switch: the ask panel owns the chat/FAQ/
 * composer, the list panel owns the conversation history. Both read the one
 * chat state below, so opening a thread from the list really opens it. */
export default function PassengerSupportScreen() {
  const { t } = useTranslation();
  const [tab, setTab] = useState<SupportTab>("ask");
  const chat = useSupportChat();

  return (
    <Screen scroll={false}>
      <AppHeader title={t("support.title")} subtitle={t("support.subtitle")} showBack={false} />

      <View className="px-4 mb-3">
        <Segmented<SupportTab>
          value={tab}
          onChange={setTab}
          options={[
            { label: t("support.tabAsk"), value: "ask" },
            { label: t("support.tabConversations"), value: "conversations" },
          ]}
        />
      </View>

      {tab === "ask" ? (
        <SupportAskPanel chat={chat} />
      ) : (
        <SupportConversationsPanel
          onOpenConversation={(id) => {
            chat.openConversation(id);
            setTab("ask");
          }}
          onStartNew={() => {
            chat.resetThread();
            setTab("ask");
          }}
        />
      )}
    </Screen>
  );
}
