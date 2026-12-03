import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";

type Props = {
  total: number;
  usd: string;
  isBooking: boolean;
  onConfirm: () => void;
};

/** The pinned total and confirm action. The caller wraps `onConfirm` in the
 * sign-in guard, so a guest is sent to Google sign-in here. */
export function CheckoutFooter({ total, usd, isBooking, onConfirm }: Props) {
  const { t } = useTranslation();

  return (
    <View className="bg-card border-t border-border px-4 pt-3" style={{ paddingBottom: 16 }}>
      <View className="flex-row items-end justify-between">
        <View>
          <Text className="text-xl font-bold text-text">{t("payment.totalAmount")}</Text>
          <Text className="text-xs text-secText mt-0.5">
            {t("payment.equivalent", { usd })}
          </Text>
        </View>
        <View className="flex-row items-baseline gap-1">
          <Text className="text-2xl font-bold text-primary">{total.toLocaleString("en-US")}</Text>
          <Text className="text-sm font-bold text-primary">{t("common.afn")}</Text>
        </View>
      </View>

      <AppButton
        label={t("payment.confirm")}
        onPress={onConfirm}
        loading={isBooking}
        disabled={isBooking}
        className="mt-3"
      />
    </View>
  );
}
