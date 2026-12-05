import { useRouter } from "expo-router";
import { type Control, Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import type { CheckoutFormValues } from "@/Schemas/checkoutSchema";
import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import { cn } from "@/utils/cn";
import { colors } from "@/utils/theme";

/** The cancellation/refund terms are part of the fare decision, so they are
 * accepted here, not buried in About. */
export function CheckoutPolicyCard({
  control,
  error,
}: {
  control: Control<CheckoutFormValues>;
  error?: string;
}) {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <View className="rounded-base border border-secBorder bg-card px-3.5 py-3">
      <Controller
        control={control}
        name="accepted"
        render={({ field }) => (
          <Ripple
            onPress={() => field.onChange(!field.value)}
            accessibilityRole="button"
            accessibilityState={{ checked: field.value }}
            accessibilityLabel={t("payment.policyAccept")}
            className="flex-row items-start gap-2.5"
          >
            <View
              className={cn(
                "w-5 h-5 rounded border items-center justify-center mt-0.5",
                field.value ? "bg-primarySolid border-primarySolid" : "border-secBorder",
              )}
            >
              {field.value ? <Icon name="check" size={13} color={colors.onPrimary} /> : null}
            </View>
            <Text className="flex-1 text-sm text-secText leading-5">
              {t("payment.policyAccept")}
            </Text>
          </Ripple>
        )}
      />

      <Ripple
        onPress={() => router.push("/passenger/policies")}
        accessibilityLabel={t("payment.readPolicy")}
        className="flex-row items-center gap-1 mt-2 ms-7"
      >
        <Icon name="description" size={13} color={colors.primary} />
        <Text className="text-xs font-bold text-primary">{t("payment.readPolicy")}</Text>
      </Ripple>

      {error ? <Text className="text-sm text-error mt-2">{error}</Text> : null}
    </View>
  );
}
