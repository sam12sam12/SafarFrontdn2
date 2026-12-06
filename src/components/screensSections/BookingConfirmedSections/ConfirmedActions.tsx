import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";

export function ConfirmedActions({
  bookingId,
  pending = false,
}: {
  bookingId: string;
  /** No ticket exists yet — only the bookings list is offered. */
  pending?: boolean;
}) {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <View className="flex-row gap-2.5 mt-2">
      {pending ? null : (
        <AppButton
          className="flex-1"
          label={t("ticket.view")}
          icon="qr-code-2"
          onPress={() =>
            router.replace({ pathname: "/passenger/booking/[id]", params: { id: bookingId } })
          }
        />
      )}
      <AppButton
        className="flex-1"
        variant="secondary"
        label={t("bookings.title")}
        icon="confirmation-number"
        onPress={() => router.dismissTo("/passenger/bookings")}
      />
    </View>
  );
}
