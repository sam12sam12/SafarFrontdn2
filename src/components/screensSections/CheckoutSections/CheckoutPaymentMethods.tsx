import { type Control, Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Icon, type IconName } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import type { CheckoutFormValues } from "@/Schemas/checkoutSchema";
import type { PaymentMethod } from "@/lib/api/types";
import { cn } from "@/utils/cn";
import { colors } from "@/utils/theme";

const METHODS: {
  value: PaymentMethod;
  titleKey: string;
  subKey: string;
  icon: IconName;
}[] = [
  {
    value: "hesabpay",
    titleKey: "payment.hesabpay",
    subKey: "payment.hesabpaySub",
    icon: "credit-card",
  },
  { value: "cash", titleKey: "payment.cash", subKey: "payment.cashSub", icon: "payments" },
];

/** HesabPay vs. cash at the counter. */
export function CheckoutPaymentMethods({
  control,
  error,
}: {
  control: Control<CheckoutFormValues>;
  error?: string;
}) {
  const { t } = useTranslation();

  return (
    <>
      <View className="flex-row items-center gap-2 mt-1 px-1">
        <Icon name="credit-card" size={18} color={colors.primary} />
        <Text className="text-base-lg font-bold text-text">{t("payment.method")}</Text>
      </View>

      <Controller
        control={control}
        name="payment"
        render={({ field }) => (
          <>
            {METHODS.map((method) => {
              const active = field.value === method.value;
              return (
                <Ripple
                  key={method.value}
                  onPress={() => field.onChange(method.value)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={t(method.titleKey)}
                  className={cn(
                    "flex-row items-start gap-2.5 rounded-lg border bg-card px-3.5 py-3.5",
                    active ? "border-primarySolid" : "border-border",
                  )}
                >
                  <View
                    className={cn(
                      "w-5 h-5 rounded-full border items-center justify-center mt-0.5",
                      active ? "border-primarySolid" : "border-secBorder",
                    )}
                  >
                    {active ? <View className="w-2.5 h-2.5 rounded-full bg-primarySolid" /> : null}
                  </View>
                  <View className="flex-1">
                    <Text className="text-base font-bold text-text">{t(method.titleKey)}</Text>
                    <Text className="text-xs text-secText mt-1 leading-4">{t(method.subKey)}</Text>
                  </View>
                  <View className="mt-0.5">
                    <Icon name={method.icon} size={19} color={colors.secText} />
                  </View>
                </Ripple>
              );
            })}
            {error ? <Text className="text-sm text-error px-1">{error}</Text> : null}
          </>
        )}
      />
    </>
  );
}
