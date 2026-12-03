import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { showToast } from "@/components/ui/Toast";

export function TrackingActions({ tripId }: { tripId: string }) {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <View className="flex-row gap-2.5">
      <AppButton
        label={t("common.shareTrip")}
        variant="secondary"
        icon="share"
        iconPosition="left"
        className="flex-1"
        onPress={() =>
          showToast("success", t("tracking.shareSuccess"), t("tracking.shareSuccessSub"))
        }
      />
      <AppButton
        label={t("common.tripDetails")}
        icon="chevron-right"
        className="flex-1"
        onPress={() => router.push({ pathname: "/passenger/trip/[id]", params: { id: tripId } })}
      />
    </View>
  );
}
