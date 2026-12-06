import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { OwnerBookingDetailsSkeleton } from "@/components/skeletons/OwnerSkeletons";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen } from "@/components/ui/Screen";

/** The page title plus either the skeleton or the missing-booking state. */
export function BookingDetailState({ loading }: { loading: boolean }) {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <Screen contentClassName="pb-8">
      <View className="px-4 pt-3">
        <Text className="text-xl font-bold text-text">{t("owner.bookingDetailsTitle")}</Text>
      </View>
      {loading ? (
        <OwnerBookingDetailsSkeleton />
      ) : (
        <EmptyState
          icon="confirmation-number"
          title={t("owner.bookingNotFound")}
          description={t("owner.bookingNotFoundBody")}
          actionLabel={t("owner.bookingsTitle")}
          onAction={() => router.dismissTo("/owner/bookings")}
        />
      )}
    </Screen>
  );
}
