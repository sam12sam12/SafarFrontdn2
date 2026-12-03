import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useCSSVariable } from "uniwind";

import { CheckoutBody } from "@/components/screensSections/CheckoutSections/CheckoutBody";
import { CheckoutFooter } from "@/components/screensSections/CheckoutSections/CheckoutFooter";
import { PaymentSkeleton } from "@/components/skeletons/PassengerSkeletons";
import { AppHeader } from "@/components/ui/AppHeader";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { Screen } from "@/components/ui/Screen";
import { useCheckoutForm } from "@/hooks/useCheckoutForm";
import { requireAuth } from "@/lib/auth/requireAuth";
import { useDriverQuery } from "@/lib/queries/driversQueries";
import { useSeatMapQuery, useTripQuery } from "@/lib/queries/tripsQueries";

export default function PaymentsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const [primary, card] = useCSSVariable(["--color-primary", "--color-card"]) as string[];
  const params = useLocalSearchParams<{ id: string; seats?: string }>();
  const seatIds = useMemo(() => (params.seats ?? "").split(",").filter(Boolean), [params.seats]);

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

  const refresh = () => {
    tripQuery.refetch();
    form.profileQuery.refetch();
  };

  return (
    <Screen
      scroll={false}
      contentClassName="pb-52"
      footer={
        trip ? (
          <CheckoutFooter
            total={form.total}
            usd={form.usd}
            isBooking={form.isBooking}
            onConfirm={requireAuth(() => form.handleSubmit(form.requestConfirm, form.onInvalid)())}
          />
        ) : null
      }
    >
      <AppHeader title={t("payment.title")} />

      {tripQuery.isLoading || seatsQuery.isLoading || !trip ? (
        <PaymentSkeleton />
      ) : (
        <CheckoutBody
          trip={trip}
          driver={driver ?? undefined}
          form={form}
          seatFallback={seatIds[0] ?? "02"}
          refreshing={tripQuery.isRefetching || form.profileQuery.isRefetching}
          onRefresh={refresh}
          tintColor={primary}
          backgroundColor={card}
        />
      )}

      <ConfirmationModal
        visible={form.confirmVisible}
        title={t("payment.confirmTitle")}
        description={t("payment.confirmMessage", {
          count: form.selectedSeats.length,
          amount: form.total.toLocaleString("en-US"),
        })}
        confirmLabel={t("payment.confirm")}
        onConfirm={form.submit}
        onCancel={() => form.setConfirmVisible(false)}
      />
    </Screen>
  );
}
