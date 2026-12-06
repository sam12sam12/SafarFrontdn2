import { useState } from "react";
import { Text, View } from "react-native";
import { useRouter } from "expo-router";

import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { AppButton } from "@/components/ui/AppButton";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { showToast } from "@/components/ui/Toast";
import type { useOwnerDriverProfile } from "@/hooks/useOwnerDriverProfile";
import { sendSms } from "@/lib/actions";
import { apiErrorMessage } from "@/lib/api/client";
import { useDeleteDriverMutation } from "@/lib/queries/driversQueries";
import { formatNumber } from "@/lib/format";
import { colors } from "@/utils/theme";

/** Documents, the latest review, and the (demo) remove-from-fleet action. */
export function OwnerDriverDocumentsCard({
  profile,
}: {
  profile: ReturnType<typeof useOwnerDriverProfile>;
}) {
  	const { t, driver, permitDays } = profile;
	const router = useRouter();
	const [confirming, setConfirming] = useState(false);
	const remove = useDeleteDriverMutation();
	if (!driver) return null;

	const remind = async () => {
		if (!(await sendSms(driver.phone))) {
			showToast("error", t("owner.contactFailed"), t("owner.contactFailedBody"));
		}
	};

	const confirmRemove = () => {
		remove.mutate(driver.id, {
			onSuccess: () => {
				setConfirming(false);
				showToast(
					"success",
					t("owner.driverDeleted"),
					t("owner.driverDeletedSub", { name: driver.name }),
				);
				router.back();
			},
			onError: (error) => {
				setConfirming(false);
				showToast("error", t("owner.couldNotDeleteDriver"), apiErrorMessage(error));
			},
		});
	};

  const documents = [
    {
      title: `${driver.vehicleModel} · ${driver.plate}`,
      subtitle: t("owner.inspectionLine", {
        date: driver.motValid ?? "—",
        km: formatNumber(driver.inspectionKm ?? 0),
      }),
      badge: t("owner.ok"),
      tone: "green" as const,
    },
    {
      title: t("owner.tazkira"),
      subtitle: t("owner.tazkiraSub"),
      badge: t("owner.verified"),
      tone: "green" as const,
    },
    {
      title: t("owner.drivingLicence"),
      subtitle: t("owner.licenceSub", { date: driver.licenceValid ?? "—" }),
      badge: t("owner.valid"),
      tone: "green" as const,
    },
    {
      title: t("owner.routePermit"),
      subtitle: t("owner.permitSub", { date: driver.permitExpiry ?? "—" }),
      badge: permitDays ? t("owner.daysLeft", { count: permitDays }) : t("owner.valid"),
      tone: permitDays ? ("amber" as const) : ("green" as const),
    },
  ];

  return (
    <>
      <Card className="gap-0">
        <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted mb-1">
          {t("owner.carDocuments")}
        </Text>
        {documents.map((row) => (
          <View
            key={row.title}
            className="flex-row items-center gap-2 py-2.5 border-t border-secBorder"
          >
            <View className="flex-1">
              <Text className="text-base-lg font-semibold text-text" numberOfLines={1}>
                {row.title}
              </Text>
              <Text className="text-2xs text-secText mt-0.5" numberOfLines={1}>
                {row.subtitle}
              </Text>
            </View>
            <Badge label={row.badge} tone={row.tone} compact />
          </View>
        ))}
        		<AppButton
		  label={t("owner.remindRenew")}
		  onPress={remind}
		  variant="warning"
		  size="sm"
		  className="mt-2"
		/>
      </Card>

      {driver.review ? (
        <Card className="gap-1.5">
          <View className="flex-row items-center justify-between">
            <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted">
              {t("owner.latestReview")}
            </Text>
            <View className="flex-row items-center gap-1">
              <Text className="text-sm font-bold text-warning">
                {driver.review.rating.toFixed(1)}
              </Text>
              <Icon name="star" size={13} color={colors.warning} />
            </View>
          </View>
          <Text className="text-base text-secText italic leading-5">“{driver.review.text}”</Text>
          <Text className="text-sm text-muted">
            {driver.review.author} · {driver.review.route}
          </Text>
        </Card>
      ) : null}

      		<AppButton
		  label={t("owner.removeFleet")}
		  variant="danger"
		  onPress={() => setConfirming(true)}
		/>

		<ConfirmationModal
		  visible={confirming}
		  danger
		  loading={remove.isPending}
		  title={t("owner.deleteDriverTitle")}
		  description={t("owner.deleteDriverBody", { name: driver.name })}
		  confirmLabel={t("owner.deleteDriver")}
		  cancelLabel={t("common.cancel")}
		  onConfirm={confirmRemove}
		  onCancel={() => setConfirming(false)}
		/>
	</>
	);
}
