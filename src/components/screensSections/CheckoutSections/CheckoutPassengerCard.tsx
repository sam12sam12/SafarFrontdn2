import { useState } from "react";
import { type Control, Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Text, TextInput, View } from "react-native";

import { CheckoutInputShell } from "@/components/screensSections/CheckoutSections/CheckoutInputShell";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import { SelectMenuSheet, type SelectOption } from "@/components/ui/SelectMenuSheet";
import type { CheckoutFormValues } from "@/Schemas/checkoutSchema";
import { colors } from "@/utils/theme";

const LABEL = "text-2xs font-bold uppercase tracking-[0.9px] text-muted mb-1.5";

type Props = {
  control: Control<CheckoutFormValues>;
  luggageLabel: (luggage: string) => string;
};

/** Name, phone, tazkira, luggage and the free-text note — one card, so the
 * checkout screen never holds form JSX. */
export function CheckoutPassengerCard({ control, luggageLabel }: Props) {
  const { t } = useTranslation();
  const [luggageSheet, setLuggageSheet] = useState(false);

  const luggageOptions: SelectOption<string>[] = ["0", "1", "2", "3", "4"].map((count) => ({
    value: count,
    label: luggageLabel(count),
    icon: count === "0" ? "luggage" : "work",
  }));

  return (
    <Card>
      <View className="flex-row items-start justify-between">
        <View className="flex-1 pr-2">
          <Text className="text-xl font-bold text-text">{t("payment.passengerDetails")}</Text>
          <Text className="text-xs text-secText mt-0.5">{t("payment.passengerSub")}</Text>
        </View>
        <Badge label={t("payment.primary")} tone="blue" />
      </View>

      <Text className={`${LABEL} mt-4`}>{t("payment.fullName")}</Text>
      <Controller
        control={control}
        name="name"
        render={({ field, fieldState }) => (
          <CheckoutInputShell icon="badge" error={fieldState.error?.message}>
            <TextInput
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              placeholder={t("payment.namePlaceholder")}
              placeholderTextColor={colors.placeholder}
              className="flex-1 text-base-lg font-semibold text-text"
            />
          </CheckoutInputShell>
        )}
      />

      <View className="flex-row gap-2.5 mt-3">
        <View className="flex-1">
          <Text className={LABEL}>{t("payment.phone")}</Text>
          <Controller
            control={control}
            name="phone"
            render={({ field, fieldState }) => (
              <CheckoutInputShell icon="phone" error={fieldState.error?.message}>
                <TextInput
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  keyboardType="phone-pad"
                  placeholder={t("payment.phonePlaceholder")}
                  placeholderTextColor={colors.placeholder}
                  className="flex-1 text-base-lg font-semibold text-text"
                />
              </CheckoutInputShell>
            )}
          />
        </View>
        <View className="flex-1">
          <Text className={LABEL}>{t("payment.tazkira")}</Text>
          <Controller
            control={control}
            name="tazkira"
            render={({ field, fieldState }) => (
              <CheckoutInputShell icon="fingerprint" error={fieldState.error?.message}>
                <TextInput
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  placeholder={t("payment.tazkiraPlaceholder")}
                  placeholderTextColor={colors.placeholder}
                  className="flex-1 text-base-lg font-semibold text-text"
                />
              </CheckoutInputShell>
            )}
          />
        </View>
      </View>

      <View className="mt-4">
        <Text className={LABEL}>{t("payment.luggage")}</Text>
        <Controller
          control={control}
          name="luggage"
          render={({ field }) => (
            <>
              <Ripple
                onPress={() => setLuggageSheet(true)}
                accessibilityLabel={t("payment.luggage")}
                className="flex-row items-center gap-2 rounded-base bg-elevated border border-secBorder px-2.5 py-2.5"
              >
                <Icon name="luggage" size={16} color={colors.secText} />
                <Text className="flex-1 text-base-lg font-semibold text-text">
                  {luggageLabel(field.value)}
                </Text>
                <Icon name="expand-more" size={18} color={colors.secText} />
              </Ripple>
              <SelectMenuSheet
                visible={luggageSheet}
                onClose={() => setLuggageSheet(false)}
                title={t("payment.luggage")}
                options={luggageOptions}
                value={field.value}
                onSelect={field.onChange}
              />
            </>
          )}
        />
      </View>

      <Controller
        control={control}
        name="note"
        render={({ field }) => (
          <Field
            className="mt-3"
            label={t("payment.note")}
            placeholder={t("payment.notePlaceholder")}
            value={field.value ?? ""}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            multiline
          />
        )}
      />
    </Card>
  );
}
