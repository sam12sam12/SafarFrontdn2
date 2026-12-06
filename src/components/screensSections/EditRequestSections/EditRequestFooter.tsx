import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";

type Props = {
  summary: string;
  /** Total after the edit. */
  total: number;
  /** The request's current total, to show what changed. */
  previousTotal: number;
  disabled: boolean;
  saving: boolean;
  onSave: () => void;
};

/** Save bar for the edit screen: the new fare first, the old one struck under
 * it only when the seats (and therefore the money) changed. */
export function EditRequestFooter({
  summary,
  total,
  previousTotal,
  disabled,
  saving,
  onSave,
}: Props) {
  const { t } = useTranslation();
  const fareChanged = total !== previousTotal;

  return (
    <View className="bg-card border-t border-border px-4 pt-3" style={{ paddingBottom: 18 }}>
      <Text className="text-sm text-secText">{summary}</Text>
      <View className="flex-row items-end justify-between mb-2.5">
        <View>
          <Text className="text-base-lg font-semibold text-text">{t("editRequest.newTotal")}</Text>
          {fareChanged ? (
            <Text className="text-2xs text-muted mt-0.5">
              {t("editRequest.wasTotal", { amount: previousTotal.toLocaleString("en-US") })}
            </Text>
          ) : null}
        </View>
        <View className="flex-row items-baseline gap-1">
          <Text className="text-2xl font-bold text-text">{total.toLocaleString("en-US")}</Text>
          <Text className="text-sm font-semibold text-secText">{t("common.afn")}</Text>
        </View>
      </View>
      <AppButton
        label={saving ? t("editRequest.saving") : t("editRequest.save")}
        icon="check-circle"
        loading={saving}
        disabled={disabled || saving}
        onPress={onSave}
      />
    </View>
  );
}
