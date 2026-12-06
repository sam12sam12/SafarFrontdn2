import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { addDaysISO, DEMO_TODAY } from "@/lib/dates";
import { cn } from "@/utils/cn";
import { colors } from "@/utils/theme";
import { AppButton } from "./AppButton";
import { BottomSheet } from "./BottomSheet";
import { CalendarMonth } from "./CalendarMonth";
import { Icon } from "./Icon";
import { Ripple } from "./Ripple";
import { TimeField, type Period } from "./TimeField";

type TimeValue = { time: string; period: Period } | null;
export type WhenValue = { date: string | null; time: TimeValue };

type Props = {
  visible: boolean;
  onClose: () => void;
  value: WhenValue;
  onApply: (value: WhenValue) => void;
};

const DEFAULT_TIME = "06:00";

/**
 * One combined "when" filter: quick day presets on top, a calendar below and an
 * always-visible "depart after" field, committed together on Apply. It edits a
 * draft (results never churn while choosing) and commits that draft on Apply
 * and on dismissal, so nothing is silently lost.
 *
 * The time field reads "Any time" until the passenger types a time or picks
 * AM/PM, and a visible "Any time" control brings the filter back to that state.
 */
export function WhenFilterSheet({ visible, onClose, value, onApply }: Props) {
  const { t } = useTranslation();

  const [draftDate, setDraftDate] = useState<string | null>(value.date);
  const [timeOn, setTimeOn] = useState<boolean>(value.time !== null);
  const [time, setTime] = useState(value.time?.time ?? "");
  const [period, setPeriod] = useState<Period>(value.time?.period ?? "AM");

  // Re-seed the draft from the committed value each time the sheet opens — the
  // render-time reset React recommends over an effect.
  const [wasOpen, setWasOpen] = useState(false);
  if (visible && !wasOpen) {
    setWasOpen(true);
    setDraftDate(value.date);
    setTimeOn(value.time !== null);
    setTime(value.time?.time ?? "");
    setPeriod(value.time?.period ?? "AM");
  } else if (!visible && wasOpen) {
    setWasOpen(false);
  }

  const draft: WhenValue = {
    date: draftDate,
    time: timeOn ? { time: time || DEFAULT_TIME, period } : null,
  };
  const dirty = draftDate !== null || timeOn;

  const presets = [
    { value: null, label: t("home.anyDate") },
    { value: addDaysISO(DEMO_TODAY, 0), label: t("common.today") },
    { value: addDaysISO(DEMO_TODAY, 1), label: t("common.tomorrow") },
  ];

  const sameAs = (next: WhenValue) =>
    next.date === value.date &&
    (next.time === null
      ? value.time === null
      : value.time !== null && next.time.time === value.time.time && next.time.period === value.time.period);

  /** Commit the draft, but only when it actually differs from the filter. */
  const commit = () => {
    if (!sameAs(draft)) onApply(draft);
  };

  /** Apply, backdrop, swipe and back all end the same way: commit, then close. */
  const close = () => {
    commit();
    onClose();
  };

  const clearAll = () => {
    setDraftDate(null);
    setTimeOn(false);
    setTime("");
    onApply({ date: null, time: null });
    onClose();
  };

  const enableTime = (next: string) => {
    setTime(next);
    if (!timeOn && next) setTimeOn(true);
  };

  return (
    <BottomSheet visible={visible} onClose={close} title={t("home.whenTitle")}>
      {/* Travel date */}
      <Text className="text-2xs font-bold uppercase tracking-[0.9px] text-muted mb-2">
        {t("home.dateTitle")}
      </Text>
      <View className="flex-row gap-2 mb-3">
        {presets.map((preset) => {
          const active = draftDate === preset.value;
          return (
            <Ripple
              key={preset.label}
              onPress={() => setDraftDate(preset.value)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={preset.label}
              className={cn(
                "flex-1 rounded-full border px-3 py-2 items-center",
                active ? "bg-primarySolid border-primarySolid" : "bg-card border-border",
              )}
            >
              <Text
                numberOfLines={1}
                className={cn(
                  "text-sm font-bold",
                  active ? "text-onPrimary" : "text-secText",
                )}
              >
                {preset.label}
              </Text>
            </Ripple>
          );
        })}
      </View>

      <CalendarMonth value={draftDate ?? ""} onSelect={setDraftDate} />

      <View className="h-px bg-border my-3" />

      {/* Depart after */}
      <View className="flex-row items-center justify-between mb-2">
        <Text className="text-2xs font-bold uppercase tracking-[0.9px] text-muted">
          {t("home.timeTitle")}
        </Text>
        {timeOn ? (
          <Ripple
            onPress={() => setTimeOn(false)}
            accessibilityLabel={t("home.anyTime")}
            className="flex-row items-center gap-1 rounded-full border border-error bg-error/10 px-2.5 py-1"
          >
            <Icon name="close" size={12} color={colors.error} />
            <Text className="text-2xs font-bold text-error">{t("home.anyTime")}</Text>
          </Ripple>
        ) : (
          <View className="flex-row items-center gap-1 rounded-full border border-border bg-card px-2.5 py-1">
            <Icon name="schedule" size={12} color={colors.secText} />
            <Text className="text-2xs font-bold text-secText">{t("home.anyTime")}</Text>
          </View>
        )}
      </View>
      <TimeField
        value={timeOn ? time : ""}
        period={period}
        unset={!timeOn}
        placeholder={t("home.anyTime")}
        onChangeValue={enableTime}
        onChangePeriod={(next) => {
          setPeriod(next);
          if (!timeOn) {
            setTimeOn(true);
            if (!time) setTime(DEFAULT_TIME);
          }
        }}
      />

      <AppButton label={t("common.apply")} icon="check" iconPosition="left" className="mt-4" onPress={close} />

      {dirty ? (
        <AppButton
          label={t("common.clearFilter")}
          onPress={clearAll}
          variant="danger"
          size="sm"
          icon="restart-alt"
          iconPosition="left"
          iconColor={colors.error}
          textClassName="text-error"
          className="mt-2"
        />
      ) : null}
    </BottomSheet>
  );
}

/** Convert a 12-hour {time, period} into minutes-from-midnight for comparison. */
export function timeValueToMinutes(value: TimeValue): number | null {
  if (!value) return null;
  const [rawH, rawM] = value.time.split(":");
  let hour = Number(rawH) % 12;
  if (value.period === "PM") hour += 12;
  const minutes = Number(rawM ?? 0) || 0;
  return hour * 60 + minutes;
}
