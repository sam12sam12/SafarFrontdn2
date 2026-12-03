import { useLocalSearchParams, useRouter } from "expo-router";

import { EditTripDialogs } from "@/components/owner/EditTripSections/EditTripDialogs";
import { EditTripHeader } from "@/components/owner/EditTripSections/EditTripHeader";
import { EditTripStepper } from "@/components/owner/EditTripSections/EditTripStepper";
import { OwnerManageTripSkeleton } from "@/components/skeletons/OwnerSkeletons";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen } from "@/components/ui/Screen";
import { useEditTrip } from "@/hooks/useEditTrip";

/**
 * Editing an existing departure runs through the same three-step shape as
 * scheduling one: core info, driver, then the car itself. The differences are
 * deliberate — the route and service are locked (bookings are priced against
 * them), and the last step is the live manifest instead of a pickup address.
 */
export default function EditTripScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const edit = useEditTrip(id);

  return (
    <Screen scroll={false}>
      <EditTripHeader edit={edit} />

      {edit.tripQuery.isLoading ? (
        <OwnerManageTripSkeleton />
      ) : !edit.trip ? (
        <EmptyState
          icon="route"
          title={edit.t("owner.tripUnavailable")}
          description={edit.t("owner.tripUnavailableBody")}
          actionLabel={edit.t("owner.tripsTitle")}
          onAction={() => router.replace("/owner")}
        />
      ) : (
        <EditTripStepper edit={edit} />
      )}

      <EditTripDialogs edit={edit} tripId={id} />
    </Screen>
  );
}
