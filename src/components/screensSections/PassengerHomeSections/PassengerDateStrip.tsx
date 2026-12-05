import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";

import { Ripple } from "@/components/ui/Ripple";
import type { PassengerSearch } from "@/hooks/usePassengerSearch";
import { formatRelativeDay } from "@/lib/dates";
import { cn } from "@/utils/cn";

const isoDaysFromNow = (offset: number) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
};

/** All dates / today / tomorrow / the day after — the three choices that cover
 * most intercity bookings, without opening the calendar sheet. */
export function PassengerDateStrip({ search }: { search: PassengerSearch }) {
  const { t, i18n } = useTranslation();
  const selected = search.filters.when.date;
  const options = [
    { value: null, label: t("home.anyDate") },
    { value: isoDaysFromNow(0), label: t("common.today") },
    { value: isoDaysFromNow(1), label: t("common.tomorrow") },
    { value: isoDaysFromNow(2), label: formatRelativeDay(isoDaysFromNow(2), i18n.language) },
  ];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      className="-mx-4 mt-2"
      contentContainerClassName="gap-2 px-4"
    >
      {options.map((option) => {
        const active = selected === option.value;
        return (
          <Ripple
            key={option.label}
            onPress={() =>
              search.filters.setWhen({
                date: option.value,
                time: active ? null : search.filters.when.time,
              })
            }
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={option.label}
            className={cn(
              "rounded-full border px-3.5 py-1.5",
              active ? "bg-primarySolid border-primarySolid" : "bg-card border-secBorder",
            )}
          >
            <Text
              className={cn(
                "text-sm font-bold whitespace-nowrap",
                active ? "text-onPrimary" : "text-secText",
              )}
            >
              {option.label}
            </Text>
          </Ripple>
        );
      })}
      <View className="w-1" />
    </ScrollView>
  );
}
