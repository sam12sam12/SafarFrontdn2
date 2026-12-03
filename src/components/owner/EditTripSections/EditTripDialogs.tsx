import PassengerSheet from "@/components/owner/EditTripSections/PassengerSheet";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { showToast } from "@/components/ui/Toast";
import type { useEditTrip } from "@/hooks/useEditTrip";

/** Everything that opens over the manifest: add/edit a passenger, remove one,
 * or the (demo) cancel-trip confirmation. */
export function EditTripDialogs({
  edit,
  tripId,
}: {
  edit: ReturnType<typeof useEditTrip>;
  tripId: string;
}) {
  const {
    t,
    trip,
    addSheet,
    addSeat,
    editTarget,
    closeSheets,
    freeSeats,
    removeTarget,
    setRemoveTarget,
    confirmRemove,
    removing,
    cancelOpen,
    setCancelOpen,
  } = edit;

  const removeDescription =
    removeTarget && removeTarget.seats.length > 1
      ? t("owner.removePassengerBodySeats", {
          name: removeTarget.passengerName,
          count: removeTarget.seats.length,
          seats: removeTarget.seats.map((seat) => t("driver.seat", { seat })).join(", "),
        })
      : t("owner.removePassengerBody", { name: removeTarget?.passengerName ?? "" });

  return (
    <>
      <PassengerSheet
        visible={addSheet || editTarget !== null}
        onClose={closeSheets}
        tripId={tripId}
        booking={editTarget}
        initialSeat={addSeat}
        freeSeats={freeSeats}
        defaultPickup={trip?.boardingPoint ?? ""}
      />

      <ConfirmationModal
        visible={removeTarget !== null}
        danger
        title={t("owner.removePassenger")}
        description={removeDescription}
        confirmLabel={t("owner.removePassenger")}
        loading={removing}
        onConfirm={confirmRemove}
        onCancel={() => setRemoveTarget(null)}
      />

      <ConfirmationModal
        visible={cancelOpen}
        danger
        title={t("owner.cancelTrip")}
        description={t("owner.cancelTripBody")}
        confirmLabel={t("owner.cancelTrip")}
        onConfirm={() => {
          setCancelOpen(false);
          // Cancelling a departure is not wired to the API yet.
          showToast("warning", t("owner.cancelTrip"), t("owner.mockDisclaimer"));
        }}
        onCancel={() => setCancelOpen(false)}
      />
    </>
  );
}
