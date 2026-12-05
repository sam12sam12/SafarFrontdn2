import { useTranslation } from "react-i18next";

import { SupportAskPanel } from "@/components/screensSections/SupportSections/SupportAskPanel";
import { AppHeader } from "@/components/ui/AppHeader";
import { Screen } from "@/components/ui/Screen";
import { useSupportChat } from "@/hooks/useSupportChat";

export default function DriverSupportScreen() {
  const { t } = useTranslation();
  const chat = useSupportChat();

  return (
    <Screen scroll={false}>
      <AppHeader title={t("support.title")} subtitle={t("support.subtitle")} />
      <SupportAskPanel chat={chat} />
    </Screen>
  );
}
