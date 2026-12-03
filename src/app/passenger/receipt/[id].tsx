import { useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { ReceiptPaymentCard } from "@/components/screensSections/ReceiptSections/ReceiptPaymentCard";
import { ReceiptSummaryCard } from "@/components/screensSections/ReceiptSections/ReceiptSummaryCard";
import { TripDetailsSkeleton } from "@/components/skeletons/PassengerSkeletons";
import { AppButton } from "@/components/ui/AppButton";
import { AppHeader } from "@/components/ui/AppHeader";
import { Screen } from "@/components/ui/Screen";
import { showToast } from "@/components/ui/Toast";
import { useBookingQuery } from "@/lib/queries/bookingsQueries";
import { useTripQuery } from "@/lib/queries/tripsQueries";

export default function ReceiptScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const bookingQuery = useBookingQuery(id);
  const { data: booking } = bookingQuery;
  const { data: trip } = useTripQuery(booking?.tripId);

  return (
    <Screen
      contentClassName="pb-8"
      refreshing={bookingQuery.isRefetching}
      onRefresh={bookingQuery.refetch}
    >
      <AppHeader title={t("receipt.title")} subtitle={booking?.code} />

      {bookingQuery.isLoading || !booking ? (
        <TripDetailsSkeleton />
      ) : (
        <View className="px-4 gap-3">
          <ReceiptSummaryCard booking={booking} trip={trip} />
          <ReceiptPaymentCard booking={booking} />

          <AppButton
            label={t("receipt.share")}
            variant="secondary"
            icon="share"
            iconPosition="left"
            onPress={() => showToast("success", t("receipt.share"), t("receipt.shareSub"))}
          />
        </View>
      )}
    </Screen>
  );
}
