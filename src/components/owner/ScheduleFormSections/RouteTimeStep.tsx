import { useState } from "react";
import {
  Controller,
  useWatch,
  type Control,
  type UseFormSetValue,
} from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import type { ScheduleTripFormValues } from "@/Schemas/scheduleTripSchema";
import { Card } from "@/components/ui/Card";
import { DatePickerSheet } from "@/components/ui/DatePickerSheet";
import { Field } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import { TimeField } from "@/components/ui/TimeField";
import type { City, ServiceType } from "@/lib/api/types";
import { agencyKeyForCity } from "@/lib/agencies";
import { formatLongDate } from "@/lib/dates";
import { cn } from "@/utils/cn";
import { colors } from "@/utils/theme";

const DIRECTIONS: { from: City; to: City }[] = [
  { from: "Kandahar", to: "Kabul" },
  { from: "Kabul", to: "Kandahar" },
];

type Props = {
  control: Control<ScheduleTripFormValues>;
  setValue: UseFormSetValue<ScheduleTripFormValues>;
};

/** Step 1 — which way the car runs, when it leaves, and what each seat sells
 * for. The direction is a pair of pick-one cards (never tabs), so switching
 * it can't be mistaken for leaving the screen. */
export default function RouteTimeStep({ control, setValue }: Props) {
  const { t, i18n } = useTranslation();
  const values = useWatch({ control });
  const [dateSheet, setDateSheet] = useState(false);

  const cityName = (city: City) => t(`common.${city.toLowerCase()}`);

  const seatPrice = Number(values.price) || 0;
  const fullTotal =
    values.service === "vip"
      ? seatPrice
      : seatPrice * 4 + (Number(values.frontSeat) || 0);

  return (
    <KeyboardAwareScrollView
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      bottomOffset={24}
      contentContainerClassName="px-4 pb-8 gap-3"
    >
      <Card className="gap-3">
        <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted">
          {t("owner.sectionRoute")}
        </Text>

        <View className="flex-row gap-2">
          {DIRECTIONS.map((option) => {
            const active = values.from === option.from;
            return (
              <Ripple
                key={option.from}
                onPress={() => {
                  setValue("from", option.from, { shouldValidate: true });
                  setValue("to", option.to, { shouldValidate: true });
                  setValue("driverId", undefined);
                  setValue("boarding", String(t(agencyKeyForCity(option.from))));
                  setValue("dropoff", String(t(agencyKeyForCity(option.to))));
                }}
                accessibilityRole="radio"
                accessibilityLabel={`${cityName(option.from)} ${cityName(option.to)}`}
                accessibilityState={{ selected: active }}
                className={cn(
                  "flex-1 flex-row items-center justify-between gap-2 rounded-base border px-3 py-3",
                  active ? "border-primarySolid bg-primarySoft" : "border-border bg-card",
                )}
              >
                <Text
                  className={cn(
                    "flex-1 text-sm font-bold",
                    active ? "text-primary" : "text-text",
                  )}
                  numberOfLines={1}
                >
                  {cityName(option.from)} → {cityName(option.to)}
                </Text>
                <Icon
                  name={active ? "check-circle" : "radio-button-unchecked"}
                  size={18}
                  color={active ? colors.primary : colors.slate}
                />
              </Ripple>
            );
          })}
        </View>

        <View className="h-[1px] bg-border" />

        <Text className="text-base-lg font-semibold text-text">{t("owner.dateLabel")}</Text>
        <Controller
          control={control}
          name="date"
          render={({ field }) => (
            <>
              <Ripple
                onPress={() => setDateSheet(true)}
                accessibilityLabel={t("common.selectDate")}
                className="flex-row items-center gap-3 rounded-base border border-border bg-elevated px-3 py-3"
              >
                <Icon name="calendar-today" size={18} color={colors.primary} />
                <Text className="flex-1 text-base-lg font-semibold text-text">
                  {formatLongDate(field.value, i18n.language)}
                </Text>
                <Icon name="expand-more" size={20} color={colors.muted} />
              </Ripple>
              <DatePickerSheet
                visible={dateSheet}
                onClose={() => setDateSheet(false)}
                value={field.value}
                onChange={field.onChange}
              />
            </>
          )}
        />

        <Controller
          control={control}
          name="departTime"
          render={({ field: timeField }) => (
            <Controller
              control={control}
              name="departPeriod"
              render={({ field: periodField }) => (
                <TimeField
                  label={t("owner.departureTime")}
                  value={timeField.value}
                  period={periodField.value}
                  onChangeValue={timeField.onChange}
                  onChangePeriod={periodField.onChange}
                />
              )}
            />
          )}
        />
        <Text className="text-sm text-muted">
          {t("owner.arrivesAbout", { time: "01:15 PM", km: 483, duration: "6h 45m" })}
        </Text>
      </Card>

      <Card className="gap-3">
        <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted">
          {t("owner.sectionFare")}
        </Text>

        <View className="flex-row gap-2">
          {[
            {
              value: "shared" as ServiceType,
              title: t("owner.sharedSeats"),
              hint: t("owner.sharedSeatsHint"),
            },
            {
              value: "vip" as ServiceType,
              title: t("owner.vipWholeCar"),
              hint: t("owner.vipWholeCarHint"),
            },
          ].map((option) => {
            const active = values.service === option.value;
            return (
              <Ripple
                key={option.value}
                onPress={() => {
                  setValue("service", option.value);
                  setValue("price", option.value === "vip" ? "4800" : "1200");
                }}
                accessibilityRole="radio"
                accessibilityLabel={option.title}
                accessibilityState={{ selected: active }}
                className={cn(
                  "flex-1 rounded-base border p-2.5",
                  active ? "border-primarySolid bg-primarySoft" : "border-border bg-card",
                )}
              >
                <Text
                  className={cn(
                    "text-base-lg font-bold",
                    active ? "text-primary" : "text-text",
                  )}
                >
                  {option.title}
                </Text>
                <Text className="text-2xs text-secText mt-0.5">{option.hint}</Text>
              </Ripple>
            );
          })}
        </View>

        <View className="flex-row gap-2.5">
          <Controller
            control={control}
            name="price"
            render={({ field, fieldState }) => (
              <Field
                className="flex-1"
                label={values.service === "vip" ? t("owner.wholeCarFare") : t("owner.pricePerSeat")}
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={fieldState.error?.message}
                keyboardType="number-pad"
                right={<Text className="text-sm font-semibold text-muted">{t("common.afn")}</Text>}
              />
            )}
          />
          {values.service === "shared" ? (
            <Controller
              control={control}
              name="frontSeat"
              render={({ field, fieldState }) => (
                <Field
                  className="flex-1"
                  label={t("owner.frontSeatPrice")}
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  error={fieldState.error?.message}
                  keyboardType="number-pad"
                  right={<Text className="text-sm font-semibold text-muted">{t("common.afn")}</Text>}
                />
              )}
            />
          ) : null}
        </View>
        <Text className="text-sm text-muted">
          {values.service === "shared" ? t("owner.frontSeatPriceHint") : t("owner.wholeCarSeats")}
        </Text>

        <View className="flex-row items-center justify-between border-t border-border pt-2.5">
          <Text className="text-sm text-secText">{t("owner.ifFullyBooked")}</Text>
          <Text className="text-base-lg font-bold text-text">
            {fullTotal.toLocaleString("en-US")} {t("common.afn")}
          </Text>
        </View>
      </Card>
    </KeyboardAwareScrollView>
  );
}
