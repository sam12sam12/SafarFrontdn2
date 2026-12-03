import { useMemo, useState } from "react";
import { Controller, useWatch, type Control } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import type { ScheduleTripFormValues } from "@/Schemas/scheduleTripSchema";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field } from "@/components/ui/Field";
import { FilterChips } from "@/components/ui/FilterChips";
import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import type { City, DriverStatus } from "@/lib/api/types";
import { useDriversQuery } from "@/lib/queries/driversQueries";
import { cn } from "@/utils/cn";
import { colors } from "@/utils/theme";

const STATUS: Record<DriverStatus, { tone: BadgeTone; key: string }> = {
  free: { tone: "green", key: "owner.statusFree" },
  "trip-today": { tone: "amber", key: "owner.statusTripToday" },
  "on-road": { tone: "blue", key: "owner.statusOnRoad" },
  rest: { tone: "slate", key: "owner.statusRest" },
};

/** Free drivers first, then the ones leaving today, then the ones already
 * out on the road or resting. */
const STATUS_RANK: Record<DriverStatus, number> = {
  free: 0,
  "trip-today": 1,
  "on-road": 2,
  rest: 3,
};

type Props = { control: Control<ScheduleTripFormValues> };

/** Step 2 — the whole fleet in one searchable list, each driver carrying
 * their live status so the owner can see who is actually free to take the
 * car today. */
export default function DriverCarStep({ control }: Props) {
  const { t } = useTranslation();
  const values = useWatch({ control });
  const { data: drivers } = useDriversQuery();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const cityName = (city: City) => t(`common.${city.toLowerCase()}`);

  const counts = useMemo(() => {
    const all = drivers ?? [];
    return {
      all: all.length,
      free: all.filter((driver) => driver.status === "free").length,
      onRoad: all.filter((driver) => driver.status === "on-road").length,
      tripToday: all.filter((driver) => driver.status === "trip-today").length,
      rest: all.filter((driver) => driver.status === "rest").length,
    };
  }, [drivers]);

  const chips = [
    { label: `${t("owner.filterAll")} · ${counts.all}`, value: "all" },
    { label: `${t("owner.countFree")} · ${counts.free}`, value: "free" },
    { label: `${t("owner.countOnRoad")} · ${counts.onRoad}`, value: "on-road" },
    { label: `${t("owner.countTripToday")} · ${counts.tripToday}`, value: "trip-today" },
    { label: `${t("owner.countRest")} · ${counts.rest}`, value: "rest" },
  ];

  const visible = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return [...(drivers ?? [])]
      .filter((driver) => filter === "all" || driver.status === filter)
      .filter(
        (driver) =>
          !needle ||
          driver.name.toLowerCase().includes(needle) ||
          driver.plate.toLowerCase().includes(needle),
      )
      .sort((a, b) => STATUS_RANK[a.status] - STATUS_RANK[b.status] || b.rating - a.rating);
  }, [drivers, filter, search]);

  return (
    <KeyboardAwareScrollView
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      bottomOffset={24}
      contentContainerClassName="px-4 pb-8 gap-3"
    >
      <Card className="gap-3">
        <View className="flex-row items-center justify-between">
          <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted">
            {t("owner.sectionDriver")} <Text className="text-error">*</Text>
          </Text>
          <Text className="text-sm font-semibold text-success">
            {t("owner.freeIn", { city: cityName(values.from ?? "Kandahar") })}
          </Text>
        </View>

        <Field
          placeholder={t("owner.searchDriver")}
          value={search}
          onChangeText={setSearch}
          icon="search"
        />

        <FilterChips options={chips} value={filter} onChange={setFilter} />
      </Card>

      <Controller
        control={control}
        name="driverId"
        render={({ field }) => (
          <View className="gap-2">
            {visible.map((driver) => {
              const active = field.value === driver.id;
              const status = STATUS[driver.status];
              return (
                <Ripple
                  key={driver.id}
                  onPress={() => {
                    field.onChange(active ? undefined : driver.id);
                    if (!active) setFilter("all");
                  }}
                  accessibilityRole="radio"
                  accessibilityLabel={driver.name}
                  accessibilityState={{ selected: active }}
                  className={cn(
                    "flex-row items-center gap-3 rounded-base border px-3 py-2.5",
                    active ? "border-primary bg-primarySoft" : "border-border bg-card",
                  )}
                >
                  <View
                    className={cn(
                      "w-10 h-10 rounded-full items-center justify-center",
                      active ? "bg-primary" : "bg-primarySoft",
                    )}
                  >
                    <Text
                      className={cn(
                        "text-sm font-bold",
                        active ? "text-onPrimary" : "text-primary",
                      )}
                    >
                      {driver.initials}
                    </Text>
                  </View>
                  <View className="flex-1">
                    <View className="flex-row items-center justify-between gap-2">
                      <Text className="flex-1 text-base-lg font-semibold text-text" numberOfLines={1}>
                        {driver.name}
                      </Text>
                      <Badge label={t(status.key)} tone={status.tone} compact />
                    </View>
                    <View className="flex-row items-center gap-1.5 mt-0.5">
                      <Icon name="star" size={10} color={colors.warning} />
                      <Text className="text-2xs text-secText">
                        {driver.rating.toFixed(1)} · {driver.plate} · {cityName(driver.base)}
                      </Text>
                    </View>
                    <Text className="text-2xs text-muted mt-0.5" numberOfLines={1}>
                      {driver.statusNote}
                    </Text>
                  </View>
                  <Icon
                    name={active ? "radio-button-checked" : "radio-button-unchecked"}
                    size={20}
                    color={active ? colors.primary : colors.slate}
                  />
                </Ripple>
              );
            })}

            {visible.length === 0 ? (
              <EmptyState
                icon="person-search"
                title={t("owner.noDriversFound")}
                description={t("owner.noDriversFoundBody")}
                actionLabel={filter !== "all" || search ? t("common.clearAll") : undefined}
                onAction={
                  filter !== "all" || search
                    ? () => {
                        setFilter("all");
                        setSearch("");
                      }
                    : undefined
                }
                position="top"
              />
            ) : null}

            {field.value ? null : (
              <View className="flex-row items-center gap-1.5 rounded-base bg-errorSoft px-2.5 py-2">
                <Icon name="error-outline" size={14} color={colors.error} />
                <Text className="flex-1 text-sm font-semibold text-error">
                  {t("owner.driverRequiredHint")}
                </Text>
              </View>
            )}
          </View>
        )}
      />
    </KeyboardAwareScrollView>
  );
}
