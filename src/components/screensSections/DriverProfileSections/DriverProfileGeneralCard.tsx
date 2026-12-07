import { useTranslation } from "react-i18next";

import { Card } from "@/components/ui/Card";
import { useLanguageStore } from "@/Stores/useLanguageStore";
import { useThemeStore } from "@/Stores/useThemeStore";
import { DriverDivider, DriverProfileRow, DriverSectionLabel } from "./DriverProfileRow";

/** Appearance and language — the same switches the passenger profile carries. */
export function DriverProfileGeneralCard({
  onThemePress,
  onLanguagePress,
}: {
  onThemePress: () => void;
  onLanguagePress: () => void;
}) {
  const { t } = useTranslation();
  const theme = useThemeStore((state) => state.theme);
  const language = useLanguageStore((state) => state.language);

  const themeLabel = theme === "light" ? t("profile.themeLight") : t("profile.themeDark");
  const languageLabel = language === "en" ? "English" : language === "ps" ? "پښتو" : "دری";

  return (
    <>
      <DriverSectionLabel label={t("profile.general")} />
      <Card className="py-0 px-4">
        <DriverProfileRow
          icon="contrast"
          tone="blue"
          title={t("profile.appearance")}
          subtitle={t("profile.appearanceSub")}
          value={themeLabel}
          onPress={onThemePress}
        />
        <DriverDivider />
        <DriverProfileRow
          icon="translate"
          tone="blue"
          title={t("profile.language")}
          subtitle={t("profile.languageSub")}
          value={languageLabel}
          onPress={onLanguagePress}
        />
      </Card>
    </>
  );
}
