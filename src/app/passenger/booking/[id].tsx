import { useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";

import { TicketScreenContent } from "@/components/screensSections/TicketSections/TicketScreenContent";
import { TripDetailsSkeleton } from "@/components/skeletons/PassengerSkeletons";
import { AppHeader } from "@/components/ui/AppHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen } from "@/components/ui/Screen";
import { useBookingTicket } from "@/hooks/useBookingTicket";

export default function BookingTicketScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const ticket = useBookingTicket(id);
  const { booking, trip } = ticket;

  if (ticket.loading) {
    return (
      <Screen contentClassName="pb-8">
        <AppHeader title={t("ticket.title")} />
        <TripDetailsSkeleton />
      </Screen>
    );
  }

  if (!booking || !trip) {
    return (
      <Screen contentClassName="pb-8">
        <AppHeader title={t("ticket.title")} />
        <EmptyState
          icon="cloud-off"
          title={t("ticket.loadFailedTitle")}
          description={t("ticket.loadFailedBody")}
          actionLabel={t("common.retry")}
          onAction={() => {
            ticket.bookingQuery.refetch();
            ticket.tripQuery.refetch();
          }}
          position="top"
        />
      </Screen>
    );
  }

  return (
    <Screen contentClassName="pb-10">
      <AppHeader
        title={booking.status === "confirmed" ? t("ticket.title") : t("ticket.requestTitle")}
        subtitle={booking.code}
      />
      <TicketScreenContent booking={booking} trip={trip} fromCache={ticket.fromCache} />
    </Screen>
  );
}
