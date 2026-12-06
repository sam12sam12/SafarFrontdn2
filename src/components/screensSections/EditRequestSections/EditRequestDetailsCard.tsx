import { type Control, Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Text, TextInput, View } from "react-native";

import type { EditRequestFormValues } from "@/Schemas/editRequestSchema";
import { CheckoutInputShell } from "@/components/screensSections/CheckoutSections/CheckoutInputShell";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { colors } from "@/utils/theme";

const LABEL = "text-2xs font-bold uppercase tracking-[0.9px] text-muted mb-1.5";

/** The details half of the edit screen: who is travelling and how to reach
 * them. It mirrors checkout's field shells so the two screens feel the same. */
export function EditRequestDetailsCard({ control }: { control: Control<EditRequestFormValues> }) {
  const { t } = useTranslation();

  return (
    <Card>
      <View className="flex-row items-start justify-between">
        <View className="flex-1 pr-2">
          <Text className="text-xl font-bold text-text">{t("editRequest.detailsTitle")}</Text>
          <Text className="text-xs text-secText mt-0.5">{t("editRequest.detailsSub")}</Text>
        </View>
        <Badge label={t("editRequest.editable")} tone="blue" />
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

      <View className="mt-3">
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

      <View className="mt-4">
        <Text className={LABEL}>{t("editRequest.note")}</Text>
        <Controller
          control={control}
          name="note"
          render={({ field }) => (
            <View className="rounded-base bg-elevated border border-secBorder px-3 py-2">
              <TextInput
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                multiline
                maxLength={500}
                textAlignVertical="top"
                placeholder={t("editRequest.notePlaceholder")}
                placeholderTextColor={colors.placeholder}
                className="min-h-[64px] text-base-lg font-semibold text-text"
              />
            </View>
          )}
        />
        <Text className="text-2xs text-muted mt-1">{t("editRequest.noteHint")}</Text>
      </View>
    </Card>
  );
}
