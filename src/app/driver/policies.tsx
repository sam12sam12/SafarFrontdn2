import { useTranslation } from "react-i18next";

import { PolicyContent } from "@/components/screensSections/LegalSections/PolicyContent";
import { AppHeader } from "@/components/ui/AppHeader";
import { Screen } from "@/components/ui/Screen";

export default function DriverPoliciesScreen() {
  const { t } = useTranslation();

  return (
    <Screen contentClassName="pb-10">
      <AppHeader title={t("policies.title")} subtitle={t("policies.subtitle")} />
      <PolicyContent />
    </Screen>
  );
}
