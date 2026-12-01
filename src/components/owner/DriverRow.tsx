import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { showToast } from "@/components/ui/Toast";
import type { Driver, Trip } from "@/lib/db/types";
import { colors } from "@/utils/theme";
import { Avatar } from "../ui/Avatar";
import { Badge } from "../ui/Badge";
import { Card } from "../ui/Card";
import { Icon, type IconName } from "../ui/Icon";
import { IconButton } from "../ui/IconButton";

type Props = {
  driver: Driver;
  /** The driver's live/next departure, when they have one. */
  trip?: Trip;
  onPress: () => void;
  onOpenTrip?: () => void;
};

const STATUS: Record<
  Driver["status"],
  {
    key: string;
    tone: "green" | "blue" | "slate";
    icon: IconName;
    color: string;
    dot: boolean;
  }
> = {
  "on-road": {
    key: "owner.statusOnRoad",
    tone: "green",
    icon: "navigation",
    color: colors.success,
    dot: true,
  },
  "trip-today": {
    key: "owner.statusTripToday",
    tone: "blue",
    icon: "schedule",
    color: colors.primary,
    dot: true,
  },
  free: {
    key: "owner.statusFree",
    tone: "green",
    icon: "check-circle",
    color: colors.success,
    dot: true,
  },
  rest: {
    key: "owner.statusRest",
    tone: "slate",
    icon: "hotel",
    color: colors.muted,
    dot: false,
  },
};

/** Fleet roster card: who the driver is, what they are doing, what they drive. */
export function DriverRow({ driver, trip, onPress, onOpenTrip }: Props) {
  const { t } = useTranslation();
  const status = STATUS[driver.status];
  const activeTrip = trip && onOpenTrip ? trip : undefined;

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
              <Text className="text-sm font-semibold text-text">
                {driver.rating.toFixed(1)}
              </Text>
              <Text className="text-sm text-secText" numberOfLines={1}>
                · {t("trip.tripsCount", { count: driver.totalTrips })}
              </Text>
            </View>
          </View>
          <Badge label={t(status.key)} tone={status.tone} compact />
        </View>

        {/* What they are doing right now — one quiet line, status colour only */}
        <View className="flex-row items-center gap-2 mt-3 rounded-base bg-elevated border border-secBorder px-2.5 py-2">
          <Icon name={status.icon} size={14} color={status.color} />
          <Text
            className="text-sm font-semibold text-secText flex-1"
            numberOfLines={1}
          >
            {driver.statusNote}
          </Text>
          {activeTrip ? (
            <Text className="text-2xs font-semibold text-muted">
              #{activeTrip.code}
            </Text>
          ) : null}
        </View>

        {/* Car */}
        <View className="flex-row items-center gap-2.5 mt-3">
          <View className="w-9 h-9 rounded-base bg-primarySoft items-center justify-center">
            <Icon name="directions-car" size={18} color={colors.primary} />
          </View>
          <View className="flex-1">
            <Text
              className="text-base-lg font-bold text-text"
              numberOfLines={1}
            >
              {driver.vehicleModel.replace(/\s+\d{4}$/, "")}
            </Text>
            <Text className="text-sm text-secText">
              {t("trip.plate", { plate: driver.plate })}
            </Text>
          </View>
          {driver.permitEndsInDays ? (
            <Badge
              label={t("owner.permitEnds", { count: driver.permitEndsInDays })}
              tone="amber"
              compact
            />
          ) : (
            <Badge label={t("owner.permitsValid")} tone="slate" compact />
          )}
        </View>

        {/* Month metrics */}
        <View className="flex-row items-center gap-2 mt-3">
          <Metric
            label={t("owner.thisMonth")}
            value={String(driver.tripsThisMonth)}
            icon="route"
          />
          <Metric
            label={t("owner.ratingLabel")}
            value={driver.rating.toFixed(1)}
            icon="star"
          />
          <Metric
            label={t("owner.homeBase")}
            value={driver.base}
            icon="place"
          />
        </View>
      </Pressable>

      <View className="flex-row items-center gap-2.5 px-4 pb-4">
        <IconButton
          icon="phone"
          size="md"
          variant="soft"
          onPress={() => showToast("info", t("owner.calling"), driver.phone)}
          accessibilityLabel={`${t("owner.callDriver")} ${driver.name}`}
        />
        {activeTrip ? (
          <AppButton
            label={t("owner.seeTrip")}
            onPress={onOpenTrip}
            size="sm"
            pill
            className="flex-1"
            icon="navigation"
            iconPosition="left"
          />
        ) : (
          <AppButton
            label={t("owner.viewProfile")}
            onPress={onPress}
            size="sm"
            pill
            className="flex-1"
            icon="chevron-right"
          />
        )}
      </View>
    </Card>
  );
}

function Metric({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: IconName;
}) {
  return (
    <View className="flex-1 rounded-base bg-elevated border border-secBorder px-2.5 py-2">
      <View className="flex-row items-center gap-1">
        <Icon name={icon} size={10} color={colors.muted} />
        <Text
          className="text-2xs font-semibold uppercase tracking-[0.6px] text-muted"
          numberOfLines={1}
        >
          {label}
        </Text>
      </View>
      <Text
        className="text-base-lg font-bold text-text mt-0.5"
        numberOfLines={1}
      >
        {value}
      </Text>
    </View>
  );
}
