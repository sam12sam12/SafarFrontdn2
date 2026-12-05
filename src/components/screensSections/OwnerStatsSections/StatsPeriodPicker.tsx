import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Modal, Pressable, Text, View } from "react-native";

import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import type { StatsRange } from "@/lib/queries/statsQueries";
import { cn } from "@/utils/cn";
import { colors } from "@/utils/theme";

import { STATS_RANGE_LABEL, STATS_RANGES } from "./statsRange";

/** A quiet pill in the header instead of a row of range tabs. The menu only
 * exists while it is open, so the report itself stays the focus. */
export function StatsPeriodPicker({
  range,
  onChange,
}: {
  range: StatsRange;
  onChange: (range: StatsRange) => void;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  const choose = (next: StatsRange) => {
    onChange(next);
    setOpen(false);
  };

  return (
    <>
      <Ripple
        onPress={() => setOpen(true)}
        accessibilityLabel={t("owner.statsPeriod")}
        className="flex-row items-center gap-1.5 rounded-full border border-border bg-elevated px-3 py-2"
      >
        <Icon name="calendar-month" size={15} color={colors.secText} />
        <Text className="text-sm font-semibold text-text">{t(STATS_RANGE_LABEL[range])}</Text>
        <Icon name="expand-more" size={16} color={colors.secText} />
      </Ripple>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable
          accessibilityLabel={t("common.close")}
          onPress={() => setOpen(false)}
          className="flex-1 bg-overlay justify-end"
        >
          <Pressable
            onPress={() => undefined}
            className="w-full self-center max-w-[560px] rounded-t-lg bg-card px-4 pt-3 pb-8"
          >
            <View className="w-10 h-1 rounded-full bg-border self-center mb-4" />
            <Text className="text-lg font-bold text-text">{t("owner.statsPeriod")}</Text>
            <View className="mt-2">
              {STATS_RANGES.map((value) => {
                const active = value === range;
                return (
                  <Ripple
                    key={value}
                    onPress={() => choose(value)}
                    accessibilityLabel={t(STATS_RANGE_LABEL[value])}
                    accessibilityState={{ selected: active }}
                    className={cn(
                      "flex-row items-center gap-3 rounded-base px-2 py-3 mt-1",
                      active && "bg-primarySoft",
                    )}
                  >
                    <Icon
                      name={active ? "radio-button-checked" : "radio-button-unchecked"}
                      size={19}
                      color={active ? colors.primary : colors.muted}
                    />
                    <Text
                      className={cn(
                        "text-base-lg font-semibold",
                        active ? "text-primary" : "text-text",
                      )}
                    >
                      {t(STATS_RANGE_LABEL[value])}
                    </Text>
                  </Ripple>
                );
              })}
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}
