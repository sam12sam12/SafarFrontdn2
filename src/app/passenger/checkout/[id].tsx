import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { CheckoutBody } from "@/components/screensSections/CheckoutSections/CheckoutBody";
import { CheckoutFooter } from "@/components/screensSections/CheckoutSections/CheckoutFooter";
import { PaymentSkeleton } from "@/components/skeletons/PassengerSkeletons";
import { AppHeader } from "@/components/ui/AppHeader";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { Screen } from "@/components/ui/Screen";
import { useCheckoutForm } from "@/hooks/useCheckoutForm";
import { useRefreshQueries } from "@/hooks/useRefreshQueries";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";
import { requireAuth } from "@/lib/auth/requireAuth";
import { useDriverQuery } from "@/lib/queries/driversQueries";
import { useSeatMapQuery, useTripQuery } from "@/lib/queries/tripsQueries";
import { refreshCheckout } from "@/utils/helpers/refreshers";

export default function PaymentsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const params = useLocalSearchParams<{ id: string; seats?: string }>();
  const seatIds = useMemo(() => (params.seats ?? "").split(",").filter(Boolean), [params.seats]);

  const { isRefreshing, onRefresh } = useRefreshQueries(refreshCheckout(params.id));
  const tripQuery = useTripQuery(params.id);
  const seatsQuery = useSeatMapQuery(params.id);
  const { data: trip } = tripQuery;
  const { data: driver } = useDriverQuery(trip?.driverId);

  const form = useCheckoutForm({
    trip,
    seats: seatsQuery.data,
    seatIds,
    onBooked: (booking) =>
      router.replace({ pathname: "/passenger/confirmed/[id]", params: { id: booking.id } }),
  });
  const guard = useUnsavedChangesGuard(form.hasChanges);

  return (
    <Screen
      scroll={false}
      footer={
        trip ? (
          <CheckoutFooter
            total={form.total}
            isBooking={form.isBooking}
            onConfirm={requireAuth(() => form.handleSubmit(form.requestConfirm, form.onInvalid)())}
          />
        ) : null
      }
    >
      <AppHeader title={t("payment.title")} onBack={guard.guardBack} />

      {tripQuery.isLoading || seatsQuery.isLoading || !trip ? (
        <PaymentSkeleton />
      ) : (
        <CheckoutBody
          trip={trip}
          driver={driver ?? undefined}
          form={form}
          seatFallback={seatIds[0] ?? "02"}
          refreshing={isRefreshing}
          onRefresh={onRefresh}
        />
      )}

      <ConfirmationModal
        visible={form.confirmVisible}
        title={t("payment.confirmTitle")}
        description={t("payment.confirmMessage", {
          count: form.selectedSeats.length,
          seats: form.seatIds.join(", "),
          amount: form.total.toLocaleString("en-US"),
        })}
        confirmLabel={t("payment.confirm")}
        onConfirm={form.submit}
        onCancel={() => form.setConfirmVisible(false)}
      />

      {guard.DiscardGuardModal}
    </Screen>
  );
}
