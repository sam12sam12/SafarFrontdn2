import { useRouter } from "expo-router";
import { Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import { Toggle } from "@/components/ui/Toggle";
import { showToast } from "@/components/ui/Toast";
import type { useOwnerDriverProfile } from "@/hooks/useOwnerDriverProfile";
import { callPhone, sendSms } from "@/lib/actions";
import { colors } from "@/utils/theme";

/**
 * The roster's identity card, laid out like the passenger driver screen — card
 * surface, stat tiles, contact actions — plus the desk's edit and assign-trip
 * shortcuts and the "can take trips" switch.
 */
export function OwnerDriverHeroCard({
  profile,
}: {
  profile: ReturnType<typeof useOwnerDriverProfile>;
}) {
  const router = useRouter();
  const { t, driver, joinedYear, canTakeTrips, setCanTakeTrips, availabilityError } = profile;
  if (!driver) return null;

  const statusLabel =
    driver.status === "trip-today"
      ? t("owner.statusTripToday")
      : driver.status === "on-road"
        ? t("owner.statusOnRoad")
        : driver.status === "free"
          ? t("owner.statusFree")
          : t("owner.statusRest");

  const statusTone =
    driver.status === "on-road"
      ? "green"
      : driver.status === "trip-today"
        ? "blue"
        : driver.status === "free"
          ? "teal"
          : "slate";

  const failed = () =>
    showToast("error", t("owner.contactFailed"), t("owner.contactFailedBody"));

  const actions: { icon: IconName; label: string; onPress: () => void }[] = [
    {
      icon: "phone",
      label: t("owner.call"),
      onPress: async () => {
        if (!(await callPhone(driver.phone))) failed();
      },
    },
    {
      icon: "sms",
      label: t("owner.message"),
      onPress: async () => {
        if (!(await sendSms(driver.phone))) failed();
      },
    },
    {
      icon: "add",
      label: t("owner.giveTrip"),
      onPress: () =>
        router.push({ pathname: "/owner/schedule", params: { driverId: driver.id } }),
    },
  ];

  return (
    <>
      <Card className="items-center p-5">
        <View className="w-full flex-row items-center justify-between">
          <Badge label={statusLabel} tone={statusTone} icon="circle" compact />
          <Ripple
            onPress={() =>
              router.push({ pathname: "/owner/driver/edit/[id]", params: { id: driver.id } })
            }
            accessibilityLabel={t("owner.edit")}
            className="flex-row items-center gap-1 rounded-full bg-primarySoft px-2.5 py-1"
          >
            <Icon name="edit" size={12} color={colors.primary} />
            <Text className="text-2xs font-bold uppercase tracking-[0.6px] text-primary">
              {t("owner.edit")}
            </Text>
          </Ripple>
        </View>

        <View className="items-center mt-4">
          <View className="rounded-full border-2 border-primaryBorder bg-primarySoft p-1">
            <Avatar initials={driver.initials} size="2xl" />
          </View>

          <Text className="text-2xl font-bold text-text text-center mt-3" numberOfLines={1}>
            {driver.name}
          </Text>
          <Text className="text-sm font-semibold text-secText mt-1" numberOfLines={1}>
            {driver.phone}
          </Text>

          <View className="flex-row items-center gap-2 mt-3">
            <InfoChip icon="place" label={`${driver.base} base`} />
            <InfoChip
              icon="workspace-premium"
              label={t("owner.drivingSince", {
                year: joinedYear.length === 2 ? `20${joinedYear}` : joinedYear,
              })}
            />
          </View>
        </View>

        <View className="w-full flex-row items-center gap-2 rounded-base border border-secBorder bg-elevated px-3 py-2 mt-4">
          <View className="w-1.5 h-1.5 rounded-full bg-success" />
          <Text className="text-2xs text-secText flex-1" numberOfLines={1}>
            {t("owner.nowLabel")}: {driver.statusNote}
          </Text>
        </View>

        <View className="flex-row gap-2 w-full mt-4">
          <Stat
            icon="star"
            iconColor={colors.warning}
            value={driver.rating.toFixed(1)}
            label={t("owner.ratingLabel")}
          />
          <Stat
            icon="calendar-month"
            value={String(driver.tripsThisMonth)}
            label={t("owner.monthTrips")}
          />
          <Stat
            icon="route"
            value={String(driver.totalTrips)}
            label={t("owner.totalTrips")}
          />
        </View>

        <View className="flex-row gap-2 w-full mt-4">
          {actions.map((action) => (
            <AppButton
              key={action.label}
              label={action.label}
              onPress={action.onPress}
              variant="ghost"
              size="xs"
              direction="column"
              icon={action.icon}
              className="flex-1"
            />
          ))}
        </View>
      </Card>

      <Card className="flex-row items-center gap-3">
        <View className="flex-1">
          <Text className="text-base-lg font-bold text-text">{t("owner.canTakeTrips")}</Text>
          <Text className="text-sm text-secText mt-0.5">{t("owner.canTakeTripsSub")}</Text>
        </View>
        <Toggle
          value={canTakeTrips}
          onChange={setCanTakeTrips}
          disabled={profile.isTogglingAvailability}
          accessibilityLabel={t("owner.canTakeTrips")}
        />
      </Card>
      {availabilityError ? (
        <Text className="text-2xs text-error px-1">{t("owner.availabilityFailed")}</Text>
      ) : null}
    </>
  );
}

function InfoChip({ icon, label }: { icon: IconName; label: string }) {
  return (
    <View className="flex-row items-center gap-1 rounded-full border border-secBorder bg-elevated px-2.5 py-1">
      <Icon name={icon} size={11} color={colors.primary} />
      <Text className="text-2xs font-semibold text-secText" numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

function Stat({
  icon,
  iconColor,
  value,
  label,
}: {
  icon: IconName;
  iconColor?: string;
  value: string;
  label: string;
}) {
  return (
    <View className="flex-1 items-center rounded-md border border-secBorder bg-elevated px-2 py-2.5">
      <View className="flex-row items-center gap-1">
        <Icon name={icon} size={12} color={iconColor ?? colors.primary} />
        <Text className="text-base-lg font-bold text-text">{value}</Text>
      </View>
      <Text
        className="text-2xs font-semibold uppercase tracking-[0.6px] text-muted mt-0.5"
        numberOfLines={1}
      >
        {label}
      </Text>
    </View>
  );
}
