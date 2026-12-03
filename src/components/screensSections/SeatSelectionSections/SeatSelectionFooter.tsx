import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";

type Props = {
  summary: string;
  total: number;
  disabled: boolean;
  onContinue: () => void;
};

export function SeatSelectionFooter({ summary, total, disabled, onContinue }: Props) {
  const { t } = useTranslation();

  return (
    <View className="bg-card border-t border-border px-4 pt-3" style={{ paddingBottom: 18 }}>
      <Text className="text-sm text-secText">{summary}</Text>
      <View className="flex-row items-end justify-between mb-2.5">
        <Text className="text-base-lg font-semibold text-text">{t("seats.totalToPay")}</Text>
        <View className="flex-row items-baseline gap-1">
          <Text className="text-2xl font-bold text-text">{total.toLocaleString("en-US")}</Text>
          <Text className="text-sm font-semibold text-secText">{t("common.afn")}</Text>
        </View>
      </View>
      <AppButton
        label={t("seats.continuePayment")}
        icon="arrow-forward"
        disabled={disabled}
        onPress={onContinue}
      />
    </View>
  );
}
