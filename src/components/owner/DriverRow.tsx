import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { showToast } from "@/components/ui/Toast";
import { callPhone, sendSms } from "@/lib/actions";
import type { Driver } from "@/lib/api/types";
import { colors } from "@/utils/theme";
import { Avatar } from "../ui/Avatar";
import { Badge } from "../ui/Badge";
import { Card } from "../ui/Card";
import { Icon, type IconName } from "../ui/Icon";
import { DriverRowMenu } from "./DriverRowMenu";

type Props = {
  driver: Driver;
  /** Opens the full driver profile — the card itself is the link. */
  onPress: () => void;
};

const STATUS: Record<
  Driver["status"],
  {
    key: string;
    tone: "green" | "blue" | "slate";
    color: string;
    dot: boolean;
  }
> = {
  "on-road": { key: "owner.statusOnRoad", tone: "green", color: colors.success, dot: true },
  "trip-today": { key: "owner.statusTripToday", tone: "blue", color: colors.primary, dot: true },
  free: { key: "owner.statusFree", tone: "green", color: colors.success, dot: true },
  rest: { key: "owner.statusRest", tone: "slate", color: colors.muted, dot: false },
};

/** Fleet roster card: who the driver is, where they are stationed, what they
 * drive — and the three things an owner actually reaches for: call, message,
 * edit. */
export function DriverRow({ driver, onPress }: Props) {
  const { t } = useTranslation();
  const status = STATUS[driver.status];
  // Drivers added without a car carry the roster placeholder; the tile is
  // then dropped instead of printing two em dashes.
  	const hasCar = driver.plate !== "—" && driver.vehicleModel !== "—";
	const car = driver.vehicleModel.replace(/\s+\d{4}$/, "");
	const contactFailed = () =>
		showToast("error", t("owner.contactFailed"), t("owner.contactFailedBody"));

  return (
    <Card className="p-0 overflow-hidden">
      <Pressable
        onPress={onPress}
        accessibilityLabel={driver.name}
        className="p-4"
        style={({ pressed }) => (pressed ? { opacity: 0.95 } : undefined)}
      >
        <View className="flex-row items-center gap-3">
          <Avatar
            initials={driver.initials}
            photo={driver.photo}
            size="lg"
            online={status.dot}
          />
          <View className="flex-1">
            <View className="flex-row items-center gap-1">
              <Text className="text-md font-bold text-text" numberOfLines={1}>
                {driver.name}
              </Text>
              <Icon name="verified" size={13} color={colors.primary} />
            </View>
            <View className="flex-row items-center gap-1 mt-0.5">
              <Icon name="star" size={12} color={colors.warning} />
              <Text className="text-sm font-semibold text-text">{driver.rating.toFixed(1)}</Text>
              <Text className="text-sm text-secText" numberOfLines={1}>
                · {t("trip.tripsCount", { count: driver.totalTrips })}
              </Text>
            </View>
          </View>
          <Badge label={t(status.key)} tone={status.tone} compact />
          <DriverRowMenu driver={driver} />
        </View>

        <View className="flex-row gap-2.5 mt-3">
          <MetaTile
            icon="location-on"
            label={t("owner.homeStation")}
            value={driver.homeTerminal}
          />
          {hasCar ? (
            <MetaTile
              icon="directions-car"
              label={t("owner.vehicleSection")}
              value={`${car} · ${driver.plate}`}
            />
          ) : null}
        </View>

        {driver.permitEndsInDays ? (
          <View className="flex-row items-center gap-1.5 mt-2.5">
            <Icon name="error-outline" size={13} color={colors.warning} />
            <Text className="text-2xs font-semibold text-warning">
              {t("owner.permitEnds", { count: driver.permitEndsInDays })}
            </Text>
          </View>
        ) : null}
      </Pressable>

      <View className="flex-row gap-2.5 border-t border-border px-4 py-3">
        <AppButton
          label={t("owner.callDriver")}
          icon="phone"
          iconPosition="left"
          variant="secondary"
          size="sm"
          className="flex-1"
          		  onPress={async () => {
			if (!(await callPhone(driver.phone))) contactFailed();
		  }}
		/>
        <AppButton
          label={t("owner.message")}
          icon="sms"
          iconPosition="left"
          variant="ghost"
          size="sm"
          className="flex-1"
          		  onPress={async () => {
			if (!(await sendSms(driver.phone))) contactFailed();
		  }}
		/>
      </View>
    </Card>
  );
}

function MetaTile({
  icon,
  label,
  value,
}: {
  icon: IconName;
  label: string;
  value: string;
}) {
  return (
    <View className="flex-1 rounded-base bg-elevated border border-secBorder px-2.5 py-2">
      <View className="flex-row items-center gap-1">
        <Icon name={icon} size={11} color={colors.muted} />
        <Text
          className="text-2xs font-semibold uppercase tracking-[0.6px] text-muted"
          numberOfLines={1}
        >
          {label}
        </Text>
      </View>
      <Text className="text-base-lg font-bold text-text mt-0.5" numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}
