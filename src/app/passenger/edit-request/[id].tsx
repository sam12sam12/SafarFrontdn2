import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { TripSummaryCard } from "@/components/passenger/TripSummaryCard";
import { EditRequestDetailsCard } from "@/components/screensSections/EditRequestSections/EditRequestDetailsCard";
import { EditRequestFooter } from "@/components/screensSections/EditRequestSections/EditRequestFooter";
import { SeatCabinCard } from "@/components/screensSections/SeatSelectionSections/SeatCabinCard";
import { TripDetailsSkeleton } from "@/components/skeletons/PassengerSkeletons";
import { AppHeader } from "@/components/ui/AppHeader";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { Screen } from "@/components/ui/Screen";
import { useEditBookingRequest } from "@/hooks/useEditBookingRequest";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";
import type { Booking } from "@/lib/api/types";
import { useDriverQuery } from "@/lib/queries/driversQueries";
import { colors } from "@/utils/theme";

/** The status the request moved to while the passenger was deciding. */
function statusLabel(booking: Booking, t: (key: string) => string) {
  switch (booking.status) {
    case "confirmed":
      return t("bookings.statusAccepted");
    case "rejected":
      return t("bookings.statusRejected");
    case "cancelled":
      return t("bookings.tabCancelled");
    default:
      return t("bookings.tabCompleted");
  }
}

/**
 * Editing a booking request while the desk has not accepted it yet. The seat
 * cabin is the same picker used at booking time, so the passenger recognises
 * exactly what they are changing; the fare updates under it before saving.
 */
export default function EditBookingRequestScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const edit = useEditBookingRequest(id);
  const { booking, trip, seats, formState, canEdit, hasChanges } = edit;
  const { guardBack, DiscardGuardModal } = useUnsavedChangesGuard(hasChanges);
  const { data: driver } = useDriverQuery(trip?.driverId);

  const header = <AppHeader title={t("editRequest.title")} subtitle={booking?.code} onBack={guardBack} />;

  if (edit.bookingQuery.isLoading || edit.tripQuery.isLoading || !booking || !trip) {
    if (edit.bookingQuery.isError) {
      return (
        <Screen contentClassName="pb-8">
          {header}
          <EmptyState
            icon="cloud-off"
            title={t("common.loadFailedTitle")}
            description={t("common.loadFailedBody")}
            actionLabel={t("common.retry")}
            onAction={() => {
              edit.bookingQuery.refetch();
              edit.tripQuery.refetch();
            }}
            position="top"
          />
        </Screen>
      );
    }
    return (
      <Screen contentClassName="pb-8">
        {header}
        <TripDetailsSkeleton />
      </Screen>
    );
  }

  // Accepted, declined or cancelled between opening the screen and now.
  if (!canEdit) {
    return (
      <Screen contentClassName="pb-8">
        {header}
        <EmptyState
          icon="lock"
          title={t("editRequest.lockedTitle")}
          description={t("editRequest.lockedBody", {
            status: statusLabel(booking, t),
          })}
          actionLabel={t("editRequest.lockedAction")}
          onAction={() =>
            router.replace({ pathname: "/passenger/booking/[id]", params: { id: booking.id } })
          }
          position="top"
        />
      </Screen>
    );
  }

  return (
    <Screen
      contentClassName="px-4 gap-3 pb-8"
      footer={
        <EditRequestFooter
          summary={seats.summary}
          total={seats.total}
          previousTotal={booking.amount}
          disabled={!hasChanges || seats.selected.length === 0}
          saving={edit.isSaving}
          onSave={edit.submit}
        />
      }
    >
      {header}

      <Card className="border-warning">
        <View className="flex-row items-start gap-3">
          <View className="w-10 h-10 rounded-full items-center justify-center bg-warningSoft">
            <Icon name="edit" size={19} color={colors.warning} />
          </View>
          <View className="flex-1">
            <Text className="text-base-lg font-bold text-text">{t("editRequest.noticeTitle")}</Text>
            <Text className="text-sm text-secText mt-1 leading-5">{t("editRequest.noticeBody")}</Text>
            {edit.lostSeats.length > 0 ? (
              <Text className="text-xs font-semibold text-warning mt-2 leading-5">
                {t("editRequest.seatTaken", { seats: edit.lostSeats.join(", ") })}
              </Text>
            ) : null}
          </View>
        </View>
      </Card>

      <SeatCabinCard
        driver={driver ?? undefined}
        trip={trip}
        selected={seats.selected}
        seatById={seats.seatById}
        onToggle={seats.toggle}
      />

      <EditRequestDetailsCard control={edit.control} />

      <TripSummaryCard trip={trip} driver={driver ?? undefined} />

      {seats.selected.length === 0 && formState.isSubmitted ? (
        <Text className="text-sm font-semibold text-error text-center">{t("seats.noSeat")}</Text>
      ) : null}

      {DiscardGuardModal}
    </Screen>
  );
}
