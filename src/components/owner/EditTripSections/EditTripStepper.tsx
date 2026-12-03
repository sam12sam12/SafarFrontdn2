import { View } from "react-native";

import DriverTripStep from "@/components/owner/EditTripSections/DriverTripStep";
import PassengersStep from "@/components/owner/EditTripSections/PassengersStep";
import TripInfoStep from "@/components/owner/EditTripSections/TripInfoStep";
import AnimatableStepper from "@/components/ui/AnimatableStepper";
import { AppButton } from "@/components/ui/AppButton";
import { LAST_STEP, type useEditTrip } from "@/hooks/useEditTrip";

/** Core info → driver → manifest, with the sticky step navigation below. */
export function EditTripStepper({ edit }: { edit: ReturnType<typeof useEditTrip> }) {
  const {
    t,
    trip,
    step,
    setStep,
    seats,
    drivers,
    driver,
    tripBookings,
    bookedCount,
    date,
    setDate,
    departTime,
    departPeriod,
    arriveTime,
    arrivePeriod,
    setDepartTime,
    setDepartPeriod,
    setArriveTime,
    setArrivePeriod,
    price,
    setPrice,
    boardingPoint,
    setBoardingPoint,
    driverId,
    setDriverId,
    dirty,
    saving,
    goNext,
    saveSchedule,
    openAdd,
    openEdit,
    onSeatPress,
    setRemoveTarget,
    setCancelOpen,
  } = edit;

  if (!trip) return null;

  return (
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
            loading={saving}
            onPress={saveSchedule}
          />
        )}
      </View>
    </>
  );
}
