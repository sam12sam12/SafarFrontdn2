import { useTranslation } from "react-i18next";

import { SupportAskPanel } from "@/components/screensSections/SupportSections/SupportAskPanel";
import { AppHeader } from "@/components/ui/AppHeader";
import { Screen } from "@/components/ui/Screen";
import { useSupportChat } from "@/hooks/useSupportChat";

/** One account has one live thread, so there is no misleading "conversations"
 * list or "start new" action: the ask panel is the whole support screen. */
export default function PassengerSupportScreen() {
  const { t } = useTranslation();
  const chat = useSupportChat();

  return (
    <Screen scroll={false}>
      <AppHeader title={t("support.title")} subtitle={t("support.subtitle")} showBack={false} />
      <SupportAskPanel chat={chat} />
    </Screen>
  );
}
