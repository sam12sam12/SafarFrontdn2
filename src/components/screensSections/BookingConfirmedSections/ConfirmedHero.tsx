import { LinearGradient } from "expo-linear-gradient";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { useCSSVariable } from "uniwind";

import { Icon } from "@/components/ui/Icon";
import { colors } from "@/utils/theme";

export function ConfirmedBackdrop() {
  const [washFrom, washTo] = useCSSVariable(["--color-washFrom", "--color-washTo"]) as string[];
  return (
    <LinearGradient
      colors={[washFrom, washTo]}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={{ position: "absolute", left: 0, right: 0, top: 0, height: 430 }}
    />
  );
}

export function ConfirmedHero({
  fromCity,
  toCity,
  pending = false,
}: {
  fromCity: string;
  toCity: string;
  /** The booking is still `new`: the desk has not accepted it yet, so the
   * screen must not say "confirmed". */
  pending?: boolean;
}) {
  const { t } = useTranslation();
  const [brandFrom, brandMid, brandTo] = useCSSVariable([
    "--color-brandFrom",
    "--color-brandMid",
    "--color-brandTo",
  ]) as string[];

  return (
    <View className="items-center">
      <View className="w-[104px] h-[104px] rounded-full bg-primarySoft items-center justify-center">
        <LinearGradient
          colors={[brandTo, brandMid, brandFrom]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ width: 82, height: 82, borderRadius: 41 }}
        >
          <View className="flex-1 items-center justify-center">
            <Icon name={pending ? "hourglass-top" : "check"} size={42} color={colors.onPrimary} />
          </View>
        </LinearGradient>
      </View>

      <View
        className={
          pending
            ? "flex-row items-center gap-1.5 rounded-full bg-elevated border border-warning px-3 py-1.5 mt-4 shadow-sm shadow-shadowColor"
            : "flex-row items-center gap-1.5 rounded-full bg-card border border-primaryBorder px-3 py-1.5 mt-4 shadow-sm shadow-shadowColor"
        }
      >
        <Icon
          name={pending ? "schedule" : "verified"}
          size={13}
          color={pending ? colors.warning : colors.primary}
        />
        <Text
          className={
            pending
              ? "text-2xs font-bold uppercase tracking-[1px] text-warning"
              : "text-2xs font-bold uppercase tracking-[1px] text-primary"
          }
        >
          {pending ? t("confirmed.pendingBadge") : t("confirmed.badge")}
        </Text>
      </View>

      <Text className="text-3xl font-bold text-text text-center mt-3">
        {pending ? t("confirmed.pendingTitle") : t("confirmed.title")}
      </Text>
      <Text className="text-base text-secText text-center mt-2 leading-5 max-w-[300px]">
        {pending
          ? t("confirmed.pendingSubtitle", { from: fromCity, to: toCity })
          : t("confirmed.subtitle", { from: fromCity, to: toCity })}
      </Text>
    </View>
  );
}
