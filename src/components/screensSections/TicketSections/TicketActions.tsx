import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";

type Props = {
  driverPhone?: string;
  canCancel: boolean;
  onShare: () => void;
  onCalendar: () => void;
  onCall: () => void;
  onSupport: () => void;
  onTrip: () => void;
  onCancel: () => void;
};

export function TicketActions({
  driverPhone,
  canCancel,
  onShare,
  onCalendar,
  onCall,
  onSupport,
  onTrip,
  onCancel,
}: Props) {
  const { t } = useTranslation();

  return (
    <View className="gap-2.5">
      <View className="flex-row gap-2.5">
        <AppButton
          label={t("ticket.share")}
          variant="secondary"
          size="sm"
          icon="share"
          iconPosition="left"
          className="flex-1"
          onPress={onShare}
        />
        <AppButton
          label={t("ticket.addCalendar")}
          variant="secondary"
          size="sm"
          icon="event"
          iconPosition="left"
          className="flex-1"
          onPress={onCalendar}
        />
      </View>

      {driverPhone ? (
        <View className="flex-row gap-2.5">
          <AppButton
            label={t("common.callDriver")}
            variant="secondary"
            size="sm"
            icon="phone"
            iconPosition="left"
            className="flex-1"
            onPress={onCall}
          />
          <AppButton
            label={t("ticket.support")}
            variant="secondary"
            size="sm"
            icon="support-agent"
            iconPosition="left"
            className="flex-1"
            onPress={onSupport}
          />
        </View>
      ) : null}

      <View className="flex-row gap-2.5">
        <AppButton
          label={t("ticket.viewTrip")}
          size="sm"
          icon="map"
          iconPosition="left"
          className="flex-1"
          onPress={onTrip}
        />
        {canCancel ? (
          <AppButton
            label={t("bookings.cancelBooking")}
            variant="danger"
            size="sm"
            className="flex-1"
            onPress={onCancel}
          />
        ) : null}
      </View>
    </View>
  );
}
