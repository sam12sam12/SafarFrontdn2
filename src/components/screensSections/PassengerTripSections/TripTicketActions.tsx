import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { showToast } from "@/components/ui/Toast";

type Props = {
  driverPhone?: string;
  canCancel: boolean;
  onCancel: () => void;
};

/** Only for a passenger holding a booking on this departure. */
export function TripTicketActions({ driverPhone, canCancel, onCancel }: Props) {
  const { t } = useTranslation();

  return (
    <>
      <View className="flex-row gap-2">
        <AppButton
          label={t("common.callDriver")}
          onPress={() =>
            showToast("info", t("common.callDriver"), driverPhone ?? t("common.highwayCaptain"))
          }
          variant="secondary"
          size="sm"
          icon="phone"
          iconPosition="left"
          className="flex-1"
        />
        <AppButton
          label={t("common.shareTrip")}
          onPress={() => showToast("success", t("common.shareTrip"), t("tracking.shareSuccessSub"))}
          variant="secondary"
          size="sm"
          icon="share"
          iconPosition="left"
          className="flex-1"
        />
      </View>

      {canCancel ? (
        <AppButton
          label={t("bookings.cancelBooking")}
          onPress={onCancel}
          variant="danger"
          size="sm"
        />
      ) : null}
    </>
  );
}
