import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Controller, type FieldErrors, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import {
  getScheduleTripDefaults,
  type ScheduleTripFormValues,
  toScheduleTripInput,
  useScheduleTripSchema,
} from "@/Schemas/scheduleTripSchema";
import { AppButton } from "@/components/ui/AppButton";
import { Card } from "@/components/ui/Card";
import { DatePickerSheet } from "@/components/ui/DatePickerSheet";
import { Field } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import { Screen } from "@/components/ui/Screen";
import { TimeField } from "@/components/ui/TimeField";
import { showToast } from "@/components/ui/Toast";
import { Toggle } from "@/components/ui/Toggle";
import type { City, ServiceType } from "@/lib/db/types";
import { useDrivers } from "@/lib/queries/driversQueries";
import { formatLongDate, formatTripDate } from "@/lib/dates";
import { useScheduleTrip } from "@/lib/queries/tripsQueries";
import { dismissLoading, showLoading } from "@/Stores/useLoadingStore";
import { cn } from "@/utils/cn";
import { colors } from "@/utils/theme";

export default function ScheduleTripScreen() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const schedule = useScheduleTrip();
  const { data: drivers } = useDrivers();
  const schema = useScheduleTripSchema();

  const { control, handleSubmit, setValue } = useForm<ScheduleTripFormValues>({
    resolver: zodResolver(schema),
    defaultValues: getScheduleTripDefaults(),
  });

  const values = useWatch({ control });
  const [dateSheet, setDateSheet] = useState(false);

  const availableDrivers = useMemo(() => {
    const inCity = (drivers ?? []).filter((driver) => driver.base === values.from);
    const freeInCity = inCity.filter((driver) => driver.status === "free");
    return freeInCity.length > 0 ? freeInCity : inCity.filter((driver) => driver.status !== "on-road");
  }, [drivers, values.from]);

  const monthlyTotal =
    values.service === "vip"
      ? Number(values.price) || 0
      : (Number(values.price) || 0) * 4 + (Number(values.extra) || 0);

  const onInvalid = (errors: FieldErrors<ScheduleTripFormValues>) => {
    if (errors.driverId) {
      showToast("error", t("owner.driverRequired"), t("owner.driverRequiredBody"));
    } else if (errors.price) {
      showToast("error", t("owner.checkFare"), t("owner.checkFareBody"));
    }
  };

  const onSubmit = async (formValues: ScheduleTripFormValues) => {
    showLoading(t("owner.publishing"));
    try {
      await schedule.mutateAsync(toScheduleTripInput(formValues));
      dismissLoading();
      showToast(
        "success",
        t("owner.tripPublished"),
        `${formValues.from} → ${formValues.to} · ${formatTripDate(formValues.date, i18n.language)} ${formValues.departTime} ${formValues.departPeriod}`,
      );
      router.back();
    } catch {
      dismissLoading();
      showToast("error", t("owner.couldNotPublish"), t("owner.tryAgain"));
    }
  };

  return (
    <Screen scroll={false} contentClassName="pb-8">
      <View className="flex-row items-center gap-3 pt-3 pb-4 px-4">
        <Ripple
          onPress={() => router.back()}
          accessibilityLabel={t("common.close")}
          className="w-10 h-10 rounded-full bg-card border border-border items-center justify-center"
        >
          <Icon name="close" size={19} color={colors.text} />
        </Ripple>
        <View className="flex-1">
          <Text className="text-xl font-bold text-text">{t("owner.scheduleTitle")}</Text>
          <Text className="text-sm text-secText mt-0.5">{t("owner.scheduleSubtitle")}</Text>
        </View>
      </View>

      <KeyboardAwareScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        bottomOffset={24}
        contentContainerClassName="px-4 pb-8"
      >
        <View className="gap-3">
          <Card className="gap-3">
            <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted">
              {t("owner.stepRoute")}
            </Text>

            <View className="flex-row items-center bg-disable rounded-full p-1">
              {[
                { from: "Kandahar" as City, to: "Kabul" as City },
                { from: "Kabul" as City, to: "Kandahar" as City },
              ].map((option) => {
                const active = values.from === option.from;
                return (
                  <Ripple
                    key={option.from}
                    onPress={() => {
                      setValue("from", option.from);
                      setValue("to", option.to);
                      setValue("driverId", undefined);
                      setValue(
                        "boarding",
                        option.from === "Kabul"
                          ? "Company Chowk · Gate 1"
                          : "Aino Mina Terminal · Gate 3",
                      );
                    }}
                    accessibilityLabel={`${option.from} to ${option.to}`}
                    accessibilityState={{ selected: active }}
                    className={cn(
                      "flex-1 rounded-full py-2 items-center",
                      active && "bg-card shadow-sm shadow-shadowColor",
                    )}
                  >
                    <Text className={cn("text-sm font-semibold", active ? "text-primary" : "text-secText")}>
                      {t(`common.${option.from.toLowerCase()}`)} → {t(`common.${option.to.toLowerCase()}`)}
                    </Text>
                  </Ripple>
                );
              })}
            </View>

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
              {t("owner.stepPrice")}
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
                    accessibilityLabel={option.title}
                    accessibilityState={{ selected: active }}
                    className={cn(
                      "flex-1 rounded-base border p-2.5",
                      active ? "border-primary bg-primarySoft" : "border-border bg-card",
                    )}
                  >
                    <Text className={cn("text-base-lg font-bold", active ? "text-primary" : "text-text")}>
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
                    label={t("owner.pricePerSeat")}
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    error={fieldState.error?.message}
                    keyboardType="number-pad"
                    right={<Text className="text-sm font-semibold text-muted">{t("common.afn")}</Text>}
                  />
                )}
              />
              <Controller
                control={control}
                name="extra"
                render={({ field }) => (
                  <Field
                    className="flex-1"
                    label={t("owner.extraLegroom")}
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    keyboardType="number-pad"
                    right={<Text className="text-sm font-semibold text-muted">{t("common.afn")}</Text>}
                  />
                )}
              />
            </View>
          </Card>

          <Card className="gap-3">
            <View className="flex-row items-center justify-between">
              <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted">
                {t("owner.stepDriver")} <Text className="text-error">*</Text>
              </Text>
              <Text className="text-sm font-semibold text-success">
                {t("owner.freeIn", { city: values.from })}
              </Text>
            </View>

            <Controller
              control={control}
              name="driverId"
              render={({ field }) => (
                <>
                  {availableDrivers.slice(0, 4).map((driver) => {
                    const active = field.value === driver.id;
                    return (
                      <Ripple
                        key={driver.id}
                        onPress={() => field.onChange(active ? undefined : driver.id)}
                        accessibilityLabel={driver.name}
                        accessibilityRole="radio"
                        accessibilityState={{ selected: active }}
                        className={cn(
                          "flex-row items-center gap-2.5 rounded-base border p-2.5",
                          active ? "border-primary" : "border-border",
                        )}
                      >
                        <View className="w-9 h-9 rounded-full bg-primarySoft items-center justify-center">
                          <Text className="text-sm font-bold text-primary">{driver.initials}</Text>
                        </View>
                        <View className="flex-1">
                          <Text className="text-base-lg font-semibold text-text">{driver.name}</Text>
                          <View className="flex-row items-center gap-1">
                            <Icon name="star" size={10} color={colors.warning} />
                            <Text className="text-2xs text-secText">
                              {driver.rating.toFixed(1)} · Fielder {driver.plate} · {t("owner.freeAllDay")}
                            </Text>
                          </View>
                        </View>
                        <Icon
                          name={active ? "radio-button-checked" : "radio-button-unchecked"}
                          size={20}
                          color={active ? colors.primary : colors.slate}
                        />
                      </Ripple>
                    );
                  })}

                  {field.value ? null : (
                    <View className="flex-row items-center gap-1.5 rounded-base bg-errorSoft px-2.5 py-2">
                      <Icon name="error-outline" size={14} color={colors.error} />
                      <Text className="text-sm font-semibold text-error flex-1">
                        {t("owner.driverRequiredHint")}
                      </Text>
                    </View>
                  )}
                </>
              )}
            />
          </Card>

          <Card className="gap-3">
            <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted">
              {t("owner.stepBoarding")}
            </Text>

            <Text className="text-base-lg font-semibold text-text">{t("owner.boardingPoint")}</Text>
            <Controller
              control={control}
              name="boarding"
              render={({ field }) => (
                <Ripple
                  onPress={() =>
                    field.onChange(
                      field.value.includes("Gate 3")
                        ? values.from === "Kabul"
                          ? "Company Chowk · Gate 1"
                          : "Aino Mina Terminal · Gate 1"
                        : values.from === "Kabul"
                          ? "Sarai Shahzada · Gate 2"
                          : "Aino Mina Terminal · Gate 3",
                    )
                  }
                  accessibilityLabel={t("owner.boardingPoint")}
                  className="flex-row items-center justify-between rounded-base border border-border bg-elevated px-3 py-3"
                >
                  <Text className="text-base-lg text-text flex-1" numberOfLines={1}>
                    {field.value}
                  </Text>
                  <Icon name="expand-more" size={20} color={colors.muted} />
                </Ripple>
              )}
            />

            <View className="flex-row items-center justify-between gap-3">
              <View className="flex-1">
                <Text className="text-base-lg font-semibold text-text">{t("owner.ghazniStop")}</Text>
                <Text className="text-sm text-secText">{t("owner.ghazniStopHint")}</Text>
              </View>
              <Controller
                control={control}
                name="restStop"
                render={({ field }) => (
                  <Toggle
                    value={field.value}
                    onChange={field.onChange}
                    accessibilityLabel={t("owner.ghazniStop")}
                  />
                )}
              />
            </View>

            <View className="flex-row items-center justify-between gap-3">
              <View className="flex-1">
                <Text className="text-base-lg font-semibold text-text">
                  {t("owner.openForBooking")}
                </Text>
                <Text className="text-sm text-secText">{t("owner.openForBookingHint")}</Text>
              </View>
              <Controller
                control={control}
                name="openForBooking"
                render={({ field }) => (
                  <Toggle
                    value={field.value}
                    onChange={field.onChange}
                    accessibilityLabel={t("owner.openForBooking")}
                  />
                )}
              />
            </View>

            <Controller
              control={control}
              name="note"
              render={({ field }) => (
                <Field
                  label={t("owner.noteToDriver")}
                  placeholder={t("owner.noteToDriverPlaceholder")}
                  value={field.value ?? ""}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  multiline
                />
              )}
            />
          </Card>

          <View className="rounded-lg bg-primary p-3.5 shadow-card shadow-shadowColor">
            <Text className="text-2xs font-bold uppercase tracking-[1px] text-onPrimary/70">
              {t("owner.summary")}
            </Text>
            <Text className="text-lg font-bold text-onPrimary mt-0.5">
              {values.from} → {values.to} · {values.departTime} {values.departPeriod}
            </Text>
            <Text className="text-sm text-onPrimary/75 mt-0.5">
              {formatTripDate(values.date ?? "", i18n.language)} ·{" "}
              {values.service === "vip" ? t("owner.vipWholeCar") : t("owner.sharedSeats")} ·{" "}
              {availableDrivers.find((driver) => driver.id === values.driverId)?.name ??
                t("owner.noDriverAssigned")}
            </Text>
            <View className="h-[1px] bg-onPrimary/20 my-2.5" />
            <View className="flex-row items-center justify-between">
              <Text className="text-sm text-onPrimary/75">{t("owner.ifFullyBooked")}</Text>
              <Text className="text-lg font-bold text-onPrimary">
                {monthlyTotal.toLocaleString("en-US")} {t("common.afn")}
              </Text>
            </View>
          </View>

          <AppButton
            label={t("owner.scheduleSubmit")}
            icon="check"
            iconPosition="left"
            loading={schedule.isPending}
            onPress={handleSubmit(onSubmit, onInvalid)}
          />
        </View>
      </KeyboardAwareScrollView>
    </Screen>
  );
}
