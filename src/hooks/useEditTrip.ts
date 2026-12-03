import { useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import type { Period } from "@/components/ui/TimeField";
import { showToast } from "@/components/ui/Toast";
import type { Booking, Seat } from "@/lib/api/types";
import { useBookingsQuery, useDeclineBookingMutation } from "@/lib/queries/bookingsQueries";
import { useDriverQuery, useDriversQuery } from "@/lib/queries/driversQueries";
import {
  useAssignDriverMutation,
  useSeatMapQuery,
  useTripQuery,
  useUpdateTripMutation,
} from "@/lib/queries/tripsQueries";

export const LAST_STEP = 3;

/**
 * Editing a departure: core info, driver, then the live manifest. Route and
 * service stay locked (bookings are priced against them); schedule and fare are
 * staged locally and committed with "Save changes".
 */
export function useEditTrip(id: string) {
  const { t } = useTranslation();
  const router = useRouter();

  const tripQuery = useTripQuery(id);
  const { data: trip } = tripQuery;
  const { data: seats } = useSeatMapQuery(id);
  const { data: bookings } = useBookingsQuery("owner");
  const { data: drivers } = useDriversQuery();
  const { data: driver } = useDriverQuery(trip?.driverId);

  const updateTrip = useUpdateTripMutation();
  const assign = useAssignDriverMutation();
  const removePassenger = useDeclineBookingMutation();

  const [step, setStep] = useState(1);
  const [date, setDate] = useState("");
  const [departTime, setDepartTime] = useState("06:30");
  const [departPeriod, setDepartPeriod] = useState<Period>("AM");
  const [arriveTime, setArriveTime] = useState("01:15");
  const [arrivePeriod, setArrivePeriod] = useState<Period>("PM");
  const [price, setPrice] = useState("");
  const [boardingPoint, setBoardingPoint] = useState("");
  const [driverId, setDriverId] = useState<string | undefined>(undefined);
  const seeded = useRef(false);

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

  const closeSheets = () => {
    setAddSheet(false);
    setEditTarget(null);
    setAddSeat(undefined);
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

  return {
    t,
    trip,
    tripQuery,
    seats,
    drivers,
    driver,
    tripBookings,
    freeSeats,
    bookedCount,
    step,
    setStep,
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
    saving: updateTrip.isPending || assign.isPending,
    removing: removePassenger.isPending,
    goBack,
    goNext,
    saveSchedule,
    addSheet,
    addSeat,
    editTarget,
    openAdd,
    openEdit,
    onSeatPress,
    closeSheets,
    removeTarget,
    setRemoveTarget,
    confirmRemove,
    cancelOpen,
    setCancelOpen,
  };
}
