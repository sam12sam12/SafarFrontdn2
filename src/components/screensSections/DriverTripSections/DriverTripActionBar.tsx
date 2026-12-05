import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppButton } from "@/components/ui/AppButton";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { showToast } from "@/components/ui/Toast";
import type { DriverTripDetailScreen } from "@/hooks/useDriverTripDetail";
import { useDriverTripStatusMutation } from "@/lib/queries/driverAppQueries";
import { formatNumber } from "@/lib/format";

export function DriverTripActionBar({ screen }: { screen: DriverTripDetailScreen }) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { trip, action, cash } = screen;
  const [confirmOpen, setConfirmOpen] = useState(false);
  const mutation = useDriverTripStatusMutation(trip?.id ?? "");

  if (!trip || !action) return null;

  const confirmKey =
    action.status === "boarding"
      ? "Start"
      : action.status === "on-road"
        ? "Depart"
        : "Complete";

  async function confirm() {
    if (!action) return;
    try {
      await mutation.mutateAsync(action.status);
      setConfirmOpen(false);
      showToast("success", t("driver.actions.done"));
    } catch {
      setConfirmOpen(false);
      showToast("error", t("driver.actions.failed"));
    }
  }

  return (
    <>
      <View
        className="border-t border-border bg-card px-4 pt-3 gap-2"
        style={{ paddingBottom: (insets?.bottom ?? 0) + 12 }}
      >
        <View className="flex-row items-center justify-between">
          <Text className="text-xs text-secText">{t("driver.cash.heading")}</Text>
          <Text className="text-xs font-bold text-text">
            {cash.due === 0
              ? t("driver.cash.allCollected")
              : `${formatNumber(cash.collected)} / ${formatNumber(cash.total)} AFN`}
          </Text>
        </View>
        <AppButton
          label={action.label}
          icon={action.icon}
          iconPosition="left"
          onPress={() => setConfirmOpen(true)}
        />
      </View>

      <ConfirmationModal
        visible={confirmOpen}
        loading={mutation.isPending}
        title={t(`driver.actions.confirm${confirmKey}`)}
        description={t(`driver.actions.confirm${confirmKey}Body`)}
        confirmLabel={action.label}
        onConfirm={confirm}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
