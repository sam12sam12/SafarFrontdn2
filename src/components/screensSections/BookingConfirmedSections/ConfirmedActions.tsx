import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";

export function ConfirmedActions({ tripId }: { tripId: string }) {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <View className="flex-row gap-2.5 mt-2">
      <AppButton
        className="flex-1"
        label={t("trip.viewTrip")}
        icon="map"
        onPress={() =>
          router.replace({ pathname: "/passenger/trip/[id]", params: { id: tripId } })
        }
      />
      <AppButton
        className="flex-1"
        variant="secondary"
        label={t("bookings.title")}
        icon="confirmation-number"
        onPress={() => router.replace("/passenger/bookings")}
      />
    </View>
  );
}
