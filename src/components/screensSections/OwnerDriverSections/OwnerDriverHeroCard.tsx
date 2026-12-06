import { useRouter } from "expo-router";
import { Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { Card } from "@/components/ui/Card";
import { Toggle } from "@/components/ui/Toggle";
import { showToast } from "@/components/ui/Toast";
import { callPhone, sendSms } from "@/lib/actions";
import type { useOwnerDriverProfile } from "@/hooks/useOwnerDriverProfile";

/** The identity card, its call/message/give-trip actions, and the roster's
 * "can take trips" switch. */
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

  	const failed = () =>
		showToast("error", t("owner.contactFailed"), t("owner.contactFailedBody"));
	const actions = [
		{
			icon: "phone" as const,
			label: t("owner.call"),
			onPress: async () => {
				if (!(await callPhone(driver.phone))) failed();
			},
		},
		{
			icon: "sms" as const,
			label: t("owner.message"),
			onPress: async () => {
				if (!(await sendSms(driver.phone))) failed();
			},
		},
		{
			icon: "add" as const,
			label: t("owner.giveTrip"),
			onPress: () =>
				router.push({ pathname: "/owner/schedule", params: { driverId: driver.id } }),
		},
	];

  return (
    <>
      <View className="rounded-xl bg-primarySolid p-4 gap-3 shadow-card shadow-shadowColor">
        <View className="flex-row items-center gap-3">
          <View className="w-12 h-12 rounded-full bg-card items-center justify-center">
            <Text className="text-lg font-bold text-avatarInk">{driver.initials}</Text>
          </View>
          <View className="flex-1">
            <Text className="text-lg font-bold text-onPrimary" numberOfLines={1}>
              {driver.name}
            </Text>
            <Text className="text-sm text-onPrimary/80">{driver.phone}</Text>
            <Text className="text-2xs text-onPrimary/70">
              {driver.base} base ·{" "}
              {t("owner.drivingSince", {
                year: joinedYear.length === 2 ? `20${joinedYear}` : joinedYear,
              })}
            </Text>
          </View>
        </View>

        <View className="flex-row items-center gap-2 rounded-base bg-onPrimary/15 px-2.5 py-2">
          <View className="w-1.5 h-1.5 rounded-full bg-success" />
          <Text className="text-2xs text-onPrimary/85 flex-1" numberOfLines={1}>
            {t("owner.nowLabel")}: {driver.statusNote}
          </Text>
          <View className="rounded-full bg-onPrimary/20 px-2 py-0.5">
            <Text className="text-2xs font-semibold text-onPrimary">{statusLabel}</Text>
          </View>
        </View>

        <View className="flex-row gap-2">
          {actions.map((action) => (
            <AppButton
              key={action.label}
              label={action.label}
              onPress={action.onPress}
              variant="glass"
              size="xs"
              direction="column"
              icon={action.icon}
              className="flex-1 bg-onPrimary/15 border-0"
            />
          ))}
        </View>
      </View>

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
