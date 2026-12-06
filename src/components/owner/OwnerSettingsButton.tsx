import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

import { HeaderIcon } from "@/components/ui/HeaderIcon";

export function OwnerSettingsButton() {
  const router = useRouter();
  const { t } = useTranslation();

  return (
    <HeaderIcon
      icon="settings"
      accessibilityLabel={t("owner.settingsTitle")}
      onPress={() => router.push("/owner/settings")}
    />
  );
}
