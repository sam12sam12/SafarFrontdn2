import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import DriverTripStep from "@/components/owner/EditTripSections/DriverTripStep";
import PassengerSheet from "@/components/owner/EditTripSections/PassengerSheet";
import PassengersStep from "@/components/owner/EditTripSections/PassengersStep";
import TripInfoStep from "@/components/owner/EditTripSections/TripInfoStep";
import { OwnerManageTripSkeleton } from "@/components/skeletons/OwnerSkeletons";
import AnimatableStepper from "@/components/ui/AnimatableStepper";
import { AppButton } from "@/components/ui/AppButton";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import { Screen } from "@/components/ui/Screen";
import { showToast } from "@/components/ui/Toast";
import type { Period } from "@/components/ui/TimeField";
import type { Booking, Seat } from "@/lib/api/types";
import { useBookings, useDeclineBooking } from "@/lib/queries/bookingsQueries";
import { useDriver, useDrivers } from "@/lib/queries/driversQueries";
import { useAssignDriver, useSeatMap, useTrip, useUpdateTrip } from "@/lib/queries/tripsQueries";
import { colors } from "@/utils/theme";

const LAST_STEP = 3;

/**
 * Editing an existing departure runs through the same three-step shape as
 * scheduling one: core info, driver, then the car itself. The differences are
 * deliberate — the route and service are locked (bookings are priced against
 * them), and the last step is the live manifest instead of a pickup address:
 * who is on board, which seats are free, add a walk-in, or fix a passenger
 * whose details were written down wrong.
 */
export default function EditTripScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const tripQuery = useTrip(id);
  const { data: trip } = tripQuery;
  const { data: seats } = useSeatMap(id);
  const { data: bookings } = useBookings("owner");
  const { data: drivers } = useDrivers();
  const { data: driver } = useDriver(trip?.driverId);

  const updateTrip = useUpdateTrip();
  const assign = useAssignDriver();
  const removePassenger = useDeclineBooking();

  const [step, setStep] = useState(1);

  // Schedule/fare edits are staged locally and committed with "Save changes".
  const [date, setDate] = useState("");
  const [departTime, setDepartTime] = useState("06:30");
  const [departPeriod, setDepartPeriod] = useState<Period>("AM");
  const [arriveTime, setArriveTime] = useState("01:15");
  const [arrivePeriod, setArrivePeriod] = useState<Period>("PM");
  const [price, setPrice] = useState("");
  const [boardingPoint, setBoardingPoint] = useState("");
  const [driverId, setDriverId] = useState<string | undefined>(undefined);
  const seeded = useRef(false);

  // Passenger sheets: add a walk-in, or edit someone already on board.
  const [addSheet, setAddSheet] = useState(false);
  const [addSeat, setAddSeat] = useState<string | undefined>(undefined);
  const [editTarget, setEditTarget] = useState<Booking | null>(null);
  const [removeTarget, setRemoveTarget] = useState<Booking | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);

  useEffect(() => {
    if (!trip || seeded.current) return;
    setDate(trip.date);
    setDepartTime(trip.departTime);
    setDepartPeriod(trip.departPeriod);
    setArriveTime(trip.arriveTime);
    setArrivePeriod(trip.arrivePeriod);
    setPrice(String(trip.price));
    setBoardingPoint(trip.boardingPoint);
    setDriverId(trip.driverId);
    seeded.current = true;
  }, [trip]);

  const tripBookings = useMemo(
    () =>
      (bookings ?? [])
        .filter(
          (booking) =>
            booking.tripId === id &&
            (booking.status === "confirmed" || booking.status === "new"),
        )
        .sort((a, b) => (a.seats[0] ?? "").localeCompare(b.seats[0] ?? "")),
    [bookings, id],
  );

  const freeSeats = useMemo(
    () => (seats ?? []).filter((seat) => seat.status === "available"),
    [seats],
  );
  // The manifest is the source of truth — the seeded trip counter can lag behind
  // a booking that already holds every seat.
  const bookedCount = (seats ?? []).filter((seat) => seat.status !== "available").length;

  const dirty =
    Boolean(trip) &&
    (date !== trip!.date ||
      departTime !== trip!.departTime ||
      departPeriod !== trip!.departPeriod ||
      arriveTime !== trip!.arriveTime ||
      arrivePeriod !== trip!.arrivePeriod ||
      Number(price) !== trip!.price ||
      boardingPoint.trim() !== trip!.boardingPoint ||
      driverId !== trip!.driverId);

  const goBack = () => (step === 1 ? router.back() : setStep(step - 1));

  const goNext = () => {
    if (step === 1) {
      const numericPrice = Number(price);
      if (!numericPrice || numericPrice < 100) {
        showToast("error", t("owner.checkFare"), t("owner.checkFareBody"));
        return;
      }
    }
    if (step === 2 && !driverId) {
      showToast("error", t("owner.driverRequired"), t("owner.driverRequiredBody"));
      return;
    }
    setStep(Math.min(step + 1, LAST_STEP));
  };

  const saveSchedule = async () => {
    if (!trip) return;
    const numericPrice = Number(price);
    if (!numericPrice || numericPrice < 100) {
      showToast("error", t("owner.checkFare"), t("owner.checkFareBody"));
      setStep(1);
      return;
    }
    if (!driverId) {
      showToast("error", t("owner.driverRequired"), t("owner.driverRequiredBody"));
      setStep(2);
      return;
    }
    try {
      await updateTrip.mutateAsync({
        tripId: trip.id,
        date,
        departTime,
        departPeriod,
        arriveTime,
        arrivePeriod,
        price: numericPrice,
        boardingPoint: boardingPoint.trim() || trip.boardingPoint,
      });
      if (driverId !== trip.driverId) {
        await assign.mutateAsync({ tripId: trip.id, driverId });
      }
      showToast("success", t("owner.tripUpdated"), t("owner.tripUpdatedSub"));
    } catch {
      showToast("error", t("owner.couldNotUpdate"), t("owner.tryAgain"));
    }
  };

  const openAdd = (seatId?: string) => {
    setAddSeat(seatId);
    setEditTarget(null);
    setAddSheet(true);
  };

  const openEdit = (booking: Booking) => {
    setAddSheet(false);
    setEditTarget(booking);
  };

  const onSeatPress = (seat: Seat, booking?: Booking) => {
    if (booking) openEdit(booking);
    else openAdd(seat.id);
  };

  const confirmRemove = async () => {
    if (!removeTarget) return;
    const name = removeTarget.passengerName;
    try {
      await removePassenger.mutateAsync(removeTarget.id);
      setRemoveTarget(null);
      showToast("warning", t("owner.passengerRemoved"), t("owner.passengerRemovedSub", { name }));
    } catch {
      setRemoveTarget(null);
      showToast("error", t("owner.tryAgain"), t("owner.tryAgain"));
    }
  };

  return (
    <Screen scroll={false}>
      <View className="flex-row items-center gap-3 px-4 pt-3 pb-1">
        <Ripple
          onPress={goBack}
          accessibilityLabel={step === 1 ? t("common.close") : t("owner.backStep")}
          className="w-10 h-10 rounded-full bg-card border border-border items-center justify-center"
        >
          <Icon name={step === 1 ? "close" : "arrow-back"} size={19} color={colors.text} />
        </Ripple>
        <View className="flex-1">
          <Text className="text-xl font-bold text-text">{t("owner.editTripTitle")}</Text>
          <Text className="text-sm text-secText mt-0.5">
            {trip ? `${t("owner.tripHeader", { code: trip.code })} · ` : ""}
            {t("owner.editTripSubtitle")}
          </Text>
        </View>
      </View>

      {tripQuery.isLoading ? (
        <OwnerManageTripSkeleton />
      ) : !trip ? (
        <EmptyState
          icon="route"
          title={t("owner.tripUnavailable")}
          description={t("owner.tripUnavailableBody")}
          actionLabel={t("owner.tripsTitle")}
          onAction={() => router.replace("/owner")}
        />
      ) : (
        <>
          <AnimatableStepper
            activeStep={step}
            steps={[
              {
                key: 1,
                label: t("owner.wzTrip"),
                content: (
                  <TripInfoStep
                    trip={trip}
                    date={date}
                    onChangeDate={setDate}
                    departTime={departTime}
                    departPeriod={departPeriod}
                    onChangeDepartTime={setDepartTime}
                    onChangeDepartPeriod={setDepartPeriod}
                    arriveTime={arriveTime}
                    arrivePeriod={arrivePeriod}
                    onChangeArriveTime={setArriveTime}
                    onChangeArrivePeriod={setArrivePeriod}
                    price={price}
                    onChangePrice={setPrice}
                    boardingPoint={boardingPoint}
                    onChangeBoardingPoint={setBoardingPoint}
                    onCancelTrip={() => setCancelOpen(true)}
                  />
                ),
              },
              {
                key: 2,
                label: t("owner.wzDriver"),
                content: (
                  <DriverTripStep
                    drivers={drivers ?? []}
                    city={trip.from}
                    selectedId={driverId}
                    onSelect={setDriverId}
                  />
                ),
              },
              {
                key: 3,
                label: t("owner.wzPassengers"),
                content: (
                  <PassengersStep
                    seats={seats ?? []}
                    bookings={tripBookings}
                    driverName={driver?.name}
                    bookedCount={bookedCount}
                    seatsTotal={trip.seatsTotal}
                    onAdd={() => openAdd()}
                    onEdit={openEdit}
                    onRemove={setRemoveTarget}
                    onSeatPress={onSeatPress}
                  />
                ),
              },
            ]}
          />

          <View className="flex-row gap-2.5 border-t border-border bg-mainBack px-4 py-3">
            {step > 1 ? (
              <AppButton
                className="flex-1"
                label={t("owner.backStep")}
                variant="secondary"
                icon="arrow-back"
                onPress={() => setStep(step - 1)}
              />
            ) : null}
            {step < LAST_STEP ? (
              <AppButton
                className={step > 1 ? "flex-[2]" : "flex-1"}
                label={t("owner.nextStep")}
                icon="arrow-forward"
                iconPosition="right"
                onPress={goNext}
              />
            ) : (
              <AppButton
                className="flex-[2]"
                label={t("owner.saveChanges")}
                icon="check"
                iconPosition="left"
                disabled={!dirty}
                loading={updateTrip.isPending || assign.isPending}
                onPress={saveSchedule}
              />
            )}
          </View>
        </>
      )}

      <PassengerSheet
        visible={addSheet || editTarget !== null}
        onClose={() => {
          setAddSheet(false);
          setEditTarget(null);
          setAddSeat(undefined);
        }}
        tripId={id}
        booking={editTarget}
        initialSeat={addSeat}
        freeSeats={freeSeats}
        defaultPickup={trip?.boardingPoint ?? ""}
      />

      <ConfirmationModal
        visible={removeTarget !== null}
        danger
        title={t("owner.removePassenger")}
        description={
          removeTarget && removeTarget.seats.length > 1
            ? t("owner.removePassengerBodySeats", {
                name: removeTarget.passengerName,
                count: removeTarget.seats.length,
                seats: removeTarget.seats
                  .map((seat) => t("driver.seat", { seat }))
                  .join(", "),
              })
            : t("owner.removePassengerBody", { name: removeTarget?.passengerName ?? "" })
        }
        confirmLabel={t("owner.removePassenger")}
        loading={removePassenger.isPending}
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
          showToast("warning", t("owner.cancelTrip"), t("owner.mockDisclaimer"));
        }}
        onCancel={() => setCancelOpen(false)}
      />
    </Screen>
  );
}
