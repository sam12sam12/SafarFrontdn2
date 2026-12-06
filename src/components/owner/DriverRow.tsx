import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { showToast } from "@/components/ui/Toast";
import { callPhone, sendSms } from "@/lib/actions";
import type { Driver } from "@/lib/api/types";
import { colors } from "@/utils/theme";
import { Avatar } from "../ui/Avatar";
import { Card } from "../ui/Card";
import { Icon } from "../ui/Icon";
import { Ripple } from "../ui/Ripple";
import { DriverRowMenu } from "./DriverRowMenu";

type Props = {
  driver: Driver;
  /** Opens the full driver profile — the card itself is the link. */
  onPress: () => void;
};

const STATUS: Record<
  Driver["status"],
  { key: string; color: string; soft: string; online: boolean }
> = {
  "on-road": {
    key: "owner.statusOnRoad",
    color: colors.primary,
    soft: "bg-primarySoft",
    online: true,
  },
  "trip-today": {
    key: "owner.statusTripToday",
    color: colors.primary,
    soft: "bg-primarySoft",
    online: true,
  },
  free: { key: "owner.statusFree", color: colors.success, soft: "bg-successSoft", online: true },
  rest: { key: "owner.statusRest", color: colors.muted, soft: "bg-elevated", online: false },
};

/**
 * Fleet roster card, kept to three lines: who they are, how they rate, where
 * they're based and what they drive — with the two things an owner reaches for
 * (call, message) as compact footer actions.
 */
export function DriverRow({ driver, onPress }: Props) {
  const { t } = useTranslation();
  const status = STATUS[driver.status];
  // Drivers added without a car carry the roster placeholder; the car line is
  // then dropped instead of printing two em dashes.
  const hasCar = driver.plate !== "—" && driver.vehicleModel !== "—";
  const car = driver.vehicleModel.replace(/\s+\d{4}$/, "");
  // Only a permit about to lapse deserves a line here; a year out it is noise
  // on every card.
  const permitDays = driver.permitEndsInDays ?? 0;
  const permitSoon = permitDays > 0 && permitDays <= 30;
  const contactFailed = () =>
    showToast("error", t("owner.contactFailed"), t("owner.contactFailedBody"));

  return (
    <Card className="p-0 overflow-hidden">
      <Ripple onPress={onPress} accessibilityLabel={driver.name} className="p-4">
        <View className="flex-row items-center gap-3">
          <Avatar
            initials={driver.initials}
            photo={driver.photo}
            size="lg"
            online={status.online}
          />

          <View className="flex-1">
            <View className="flex-row items-center gap-1.5">
              <Text className="text-md font-bold text-text shrink" numberOfLines={1}>
                {driver.name}
              </Text>
              <Icon name="verified" size={13} color={colors.primary} />
            </View>

            <View className="flex-row items-center gap-1.5 mt-1">
              <Icon name="star" size={12} color={colors.warning} />
              <Text className="text-sm font-bold text-text">{driver.rating.toFixed(1)}</Text>
              <Text className="text-sm text-muted">·</Text>
              <Text className="text-sm text-secText" numberOfLines={1}>
                {t("trip.tripsCount", { count: driver.totalTrips })}
              </Text>
              <View
                className={`flex-row items-center gap-1 rounded-full ${status.soft} px-1.5 py-0.5 ms-1`}
              >
                <View
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: status.color }}
                />
                <Text
                  className="text-2xs font-bold uppercase tracking-[0.4px]"
                  style={{ color: status.color }}
                >
                  {t(status.key)}
                </Text>
              </View>
            </View>

            <View className="flex-row items-center gap-1 mt-1.5">
              <Icon name="location-on" size={11} color={colors.muted} />
              <Text className="text-xs text-secText shrink" numberOfLines={1}>
                {driver.homeTerminal}
              </Text>
            </View>

            {hasCar ? (
              <View className="flex-row items-center gap-1 mt-0.5">
                <Icon name="directions-car" size={11} color={colors.muted} />
                <Text className="text-xs text-secText shrink" numberOfLines={1}>
                  {car} · {driver.plate}
                </Text>
              </View>
            ) : null}
          </View>

          <DriverRowMenu driver={driver} />
        </View>

        {permitSoon ? (
          <View className="flex-row items-center gap-1.5 mt-2">
            <Icon name="error-outline" size={12} color={colors.warning} />
            <Text className="text-2xs font-semibold text-warning" numberOfLines={1}>
              {t("owner.permitEnds", { count: permitDays })}
            </Text>
          </View>
        ) : null}
      </Ripple>

      <View className="flex-row gap-2 border-t border-secBorder px-3 py-2">
        <AppButton
          label={t("owner.callDriver")}
          icon="phone"
          iconPosition="left"
          variant="ghost"
          size="xs"
          className="flex-1"
          onPress={async () => {
            if (!(await callPhone(driver.phone))) contactFailed();
          }}
        />
        <AppButton
          label={t("owner.message")}
          icon="sms"
          iconPosition="left"
          variant="secondary"
          size="xs"
          className="flex-1"
          onPress={async () => {
            if (!(await sendSms(driver.phone))) contactFailed();
          }}
        />
      </View>
    </Card>
  );
}
