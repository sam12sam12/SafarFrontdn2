import { zodResolver } from "@hookform/resolvers/zod";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Controller, type FieldErrors, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import {
  type AddWalkInFormValues,
  getAddWalkInDefaults,
  toAddWalkInInput,
  useAddWalkInSchema,
} from "@/Schemas/addWalkInSchema";
import { OwnerManageTripSkeleton } from "@/components/skeletons/OwnerSkeletons";
import { CabinManifest } from "@/components/trip/CabinManifest";
import { TripRouteHero } from "@/components/trip/TripRouteHero";
import { AppButton } from "@/components/ui/AppButton";
import { AppHeader } from "@/components/ui/AppHeader";
import { Badge } from "@/components/ui/Badge";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Card } from "@/components/ui/Card";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { DatePickerSheet } from "@/components/ui/DatePickerSheet";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import { Screen } from "@/components/ui/Screen";
import { Section } from "@/components/ui/Section";
import { Segmented } from "@/components/ui/Segmented";
import { TimeField, type Period } from "@/components/ui/TimeField";
import { showToast } from "@/components/ui/Toast";
import type { Booking, Seat } from "@/lib/db/types";
import { formatLongDate, formatTripDate } from "@/lib/dates";
import {
  useAddWalkIn,
  useBookings,
  useDeclineBooking,
} from "@/lib/queries/bookingsQueries";
import { useDriver, useDrivers } from "@/lib/queries/driversQueries";
import { useAssignDriver, useSeatMap, useTrip, useUpdateTrip } from "@/lib/queries/tripsQueries";
import { cn } from "@/utils/cn";
import { colors } from "@/utils/theme";

const LUGGAGE_OPTIONS = ["", "1", "2", "3"];

export default function EditTripScreen() {
  const { t, i18n } = useTranslation();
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
  const addWalkIn = useAddWalkIn();
  const removePassenger = useDeclineBooking();

  // Schedule/fare edits are staged locally and committed with "Save changes".
  const [date, setDate] = useState("");
  const [departTime, setDepartTime] = useState("06:30");
  const [departPeriod, setDepartPeriod] = useState<Period>("AM");
  const [arriveTime, setArriveTime] = useState("01:15");
  const [arrivePeriod, setArrivePeriod] = useState<Period>("PM");
  const [price, setPrice] = useState("");
  const [boardingPoint, setBoardingPoint] = useState("");
  const seeded = useRef(false);

  const [dateSheet, setDateSheet] = useState(false);
  const [pickedDriver, setPickedDriver] = useState<string | undefined>(undefined);

  // Walk-in form (in a bottom sheet): seat + passenger details.
  const [addSheet, setAddSheet] = useState(false);
  const walkInSchema = useAddWalkInSchema();
  const {
    control: walkInControl,
    handleSubmit: handleWalkInSubmit,
    reset: resetWalkIn,
  } = useForm<AddWalkInFormValues>({
    resolver: zodResolver(walkInSchema),
    defaultValues: getAddWalkInDefaults(null, ""),
  });
  const wSeat = useWatch({ control: walkInControl, name: "seatId" });

  // Passenger card (tapping an occupied seat).
  const [detail, setDetail] = useState<Booking | null>(null);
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
    seeded.current = true;
  }, [trip]);

  const tripBookings = useMemo(
    () =>
      (bookings ?? []).filter(
        (booking) =>
          booking.tripId === id &&
          (booking.status === "confirmed" || booking.status === "new"),
      ),
    [bookings, id],
  );
  const freeSeats = useMemo(
    () => (seats ?? []).filter((seat) => seat.status === "available"),
    [seats],
  );
  // The manifest is the source of truth — the seeded trip counter can lag behind
  // a booking that already holds every seat.
  const bookedCount = (seats ?? []).filter((seat) => seat.status !== "available").length;

  const inCity = (drivers ?? []).filter((entry) => entry.base === trip?.from);
  const freeInCity = inCity.filter((entry) => entry.status === "free");
  const candidates =
    freeInCity.length > 0 ? freeInCity : inCity.filter((entry) => entry.status !== "on-road");

  const dirty =
    Boolean(trip) &&
    (date !== trip!.date ||
      departTime !== trip!.departTime ||
      departPeriod !== trip!.departPeriod ||
      arriveTime !== trip!.arriveTime ||
      arrivePeriod !== trip!.arrivePeriod ||
      Number(price) !== trip!.price ||
      boardingPoint.trim() !== trip!.boardingPoint);

  const saveSchedule = async () => {
    if (!trip) return;
    const numericPrice = Number(price);
    if (!numericPrice || numericPrice < 100) {
      showToast("error", t("owner.checkFare"), t("owner.checkFareBody"));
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
      showToast("success", t("owner.tripUpdated"), t("owner.tripUpdatedSub"));
    } catch {
      showToast("error", t("owner.couldNotUpdate"), t("owner.tryAgain"));
    }
  };

  const openAdd = (seatId?: string) => {
    resetWalkIn(getAddWalkInDefaults(seatId ?? freeSeats[0]?.id ?? null, trip?.boardingPoint ?? ""));
    setAddSheet(true);
  };

  const onWalkInInvalid = (errors: FieldErrors<AddWalkInFormValues>) => {
    if (errors.name) {
      showToast("error", t("owner.nameRequired"), t("owner.nameRequiredBody"));
    }
  };

  const submitWalkIn = async (values: AddWalkInFormValues) => {
    if (!trip || !values.seatId) return;
    try {
      await addWalkIn.mutateAsync(
        toAddWalkInInput(
          trip.id,
          values,
          values.luggage ? t("payment.luggageBags", { count: Number(values.luggage) }) : undefined,
        ),
      );
      setAddSheet(false);
      showToast(
        "success",
        t("owner.passengerAdded"),
        t("owner.passengerAddedSub", { name: values.name.trim() }),
      );
    } catch {
      showToast("error", t("owner.couldNotAddDriver"), t("owner.tryAgain"));
    }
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

  const onSeatPress = (seat: Seat, booking?: Booking) => {
    if (booking) setDetail(booking);
    else openAdd(seat.id);
  };

  const detailRows = detail
    ? [
        {
          label: t("owner.seatsHeading"),
          value: detail.seats.map((seat) => t("driver.seat", { seat })).join(", "),
        },
        { label: t("owner.bookingCode"), value: detail.code },
        { label: t("owner.pickup"), value: detail.pickup || "—" },
        { label: t("owner.luggage"), value: detail.luggage || t("payment.luggageNone") },
        ...(detail.note ? [{ label: t("owner.noteOptional"), value: detail.note }] : []),
      ]
    : [];

  return (
    <Screen
      contentClassName="pb-28"
      refreshing={tripQuery.isRefetching}
      onRefresh={() => tripQuery.refetch()}
      footer={
        trip ? (
          <View className="bg-card border-t border-border px-4 py-3">
            <AppButton
              label={t("owner.saveChanges")}
              icon="check"
              iconPosition="left"
              disabled={!dirty}
              loading={updateTrip.isPending}
              onPress={saveSchedule}
            />
          </View>
        ) : null
      }
    >
      <AppHeader
        title={t("owner.editTripTitle")}
        subtitle={trip ? t("owner.tripHeader", { code: trip.code }) : undefined}
      />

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
        <View className="px-4">
          {/* Same route hero as the passenger trip screen. */}
          <TripRouteHero
            trip={trip}
            driver={driver ?? undefined}
            dateText={formatTripDate(trip.date, i18n.language)}
          />

          <Section title={t("owner.passengers")}>
            <Card className="p-4">
              <View className="flex-row items-center justify-between">
                <Text className="text-sm font-semibold text-secText">
                  {t("owner.tapSeat")}
                </Text>
                <Badge
                  label={t("owner.seatsBookedOf", {
                    booked: bookedCount,
                    total: trip.seatsTotal,
                  })}
                  tone="blue"
                  icon="groups"
                  compact
                />
              </View>

              <CabinManifest
                seats={seats ?? []}
                bookings={tripBookings}
                driverName={driver?.name}
                onSeatPress={onSeatPress}
              />

              <View className="flex-row items-center justify-around rounded-full bg-elevated border border-secBorder py-2 mt-2">
                <Legend tone="bg-card border border-border" label={t("owner.seatOpenShort")} />
                <Legend tone="bg-disable border border-secBorder" label={t("seats.reserved")} />
              </View>

              {freeSeats.length > 0 ? (
                <AppButton
                  label={t("owner.addPassenger")}
                  variant="ghost"
                  size="sm"
                  icon="person-add"
                  iconPosition="left"
                  className="mt-3"
                  onPress={() => openAdd()}
                />
              ) : null}
            </Card>
          </Section>

          <Section title={t("owner.scheduleFare")}>
            <Card className="gap-3">
              <View>
                <Text className="text-base-lg font-semibold text-text mb-2">
                  {t("owner.dateLabel")}
                </Text>
                <Ripple
                  onPress={() => setDateSheet(true)}
                  accessibilityLabel={t("common.selectDate")}
                  className="flex-row items-center gap-3 rounded-base border border-border bg-elevated px-3 py-3"
                >
                  <Icon name="calendar-today" size={18} color={colors.primary} />
                  <Text className="flex-1 text-base-lg font-semibold text-text">
                    {formatLongDate(date || trip.date, i18n.language)}
                  </Text>
                  <Icon name="expand-more" size={20} color={colors.muted} />
                </Ripple>
              </View>

              <View>
                <Text className="text-base-lg font-semibold text-text mb-2">
                  {t("owner.departureTime")}
                </Text>
                <TimeField
                  value={departTime}
                  period={departPeriod}
                  onChangeValue={setDepartTime}
                  onChangePeriod={setDepartPeriod}
                />
              </View>

              <View>
                <Text className="text-base-lg font-semibold text-text mb-2">
                  {t("owner.arrivalTime")}
                </Text>
                <TimeField
                  value={arriveTime}
                  period={arrivePeriod}
                  onChangeValue={setArriveTime}
                  onChangePeriod={setArrivePeriod}
                />
              </View>

              <Field
                label={t("owner.pricePerSeat")}
                value={price}
                onChangeText={setPrice}
                keyboardType="number-pad"
                right={<Text className="text-sm font-semibold text-muted">{t("common.afn")}</Text>}
              />

              <Field
                label={t("owner.boardingPoint")}
                value={boardingPoint}
                onChangeText={setBoardingPoint}
                icon="place"
                placeholder={t("owner.mahallaPlaceholder")}
              />
            </Card>
          </Section>

          <Section title={t("owner.driverCar")}>
            <Card className="gap-2.5">
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-secText">
                  {driver ? driver.vehicleModel : t("owner.noDriverAssigned")}
                </Text>
                {driver ? (
                  <Text className="text-sm font-semibold text-success">{driver.name}</Text>
                ) : (
                  <Text className="text-sm font-semibold text-warning">
                    {t("owner.needsDriverBadge")}
                  </Text>
                )}
              </View>

              {candidates.slice(0, 4).map((entry) => {
                const active = pickedDriver === entry.id;
                const current = entry.id === trip.driverId;
                return (
                  <Ripple
                    key={entry.id}
                    onPress={() => setPickedDriver(active ? undefined : entry.id)}
                    accessibilityRole="radio"
                    accessibilityLabel={entry.name}
                    accessibilityState={{ selected: active }}
                    className={cn(
                      "flex-row items-center gap-2.5 rounded-base border p-2.5",
                      active || current ? "border-primary" : "border-border",
                    )}
                  >
                    <View className="w-9 h-9 rounded-full bg-primarySoft items-center justify-center">
                      <Text className="text-sm font-bold text-primary">{entry.initials}</Text>
                    </View>
                    <View className="flex-1">
                      <Text className="text-base-lg font-semibold text-text">{entry.name}</Text>
                      <View className="flex-row items-center gap-1">
                        <Icon name="star" size={10} color={colors.warning} />
                        <Text className="text-2xs text-secText">
                          {entry.rating.toFixed(1)} · {entry.vehicleModel} · {entry.plate}
                        </Text>
                      </View>
                    </View>
                    <Icon
                      name={active ? "radio-button-checked" : "radio-button-unchecked"}
                      size={20}
                      color={active ? colors.primary : colors.slate}
                    />
                  </Ripple>
                );
              })}

              <AppButton
                label={t("owner.assignNotify")}
                variant="secondary"
                loading={assign.isPending}
                disabled={!pickedDriver}
                onPress={async () => {
                  if (!pickedDriver) return;
                  try {
                    await assign.mutateAsync({ tripId: trip.id, driverId: pickedDriver });
                    showToast(
                      "success",
                      t("owner.driverAssigned"),
                      candidates.find((entry) => entry.id === pickedDriver)?.name ?? "",
                    );
                    setPickedDriver(undefined);
                  } catch {
                    showToast("error", t("owner.couldNotAssign"), t("owner.tryAnotherDriver"));
                  }
                }}
              />
            </Card>
          </Section>

          <View className="mt-6">
            <AppButton
              label={t("owner.cancelTrip")}
              variant="danger"
              icon="cancel"
              iconPosition="left"
              onPress={() => setCancelOpen(true)}
            />
          </View>
        </View>
      )}

      <DatePickerSheet
        visible={dateSheet}
        onClose={() => setDateSheet(false)}
        value={date || trip?.date || ""}
        onChange={setDate}
      />

      {/* Occupied seat → who is on board, how they paid, and the way off. */}
      <BottomSheet
        visible={detail !== null}
        onClose={() => setDetail(null)}
        title={t("owner.passengerTitle")}
      >
        {detail ? (
          <View className="gap-3">
            <View className="flex-row items-center gap-3">
              <View className="w-11 h-11 rounded-full bg-primarySoft items-center justify-center">
                <Text className="text-base-lg font-bold text-primary">{detail.initials}</Text>
              </View>
              <View className="flex-1">
                <Text className="text-lg font-bold text-text" numberOfLines={1}>
                  {detail.passengerName}
                </Text>
                <Text className="text-sm text-secText mt-0.5">{detail.phone}</Text>
              </View>
              <Badge
                label={
                  detail.paymentStatus === "paid" ? t("bookings.paid") : t("owner.unpaidLegend")
                }
                tone={detail.paymentStatus === "paid" ? "green" : "amber"}
                compact
              />
            </View>

            <View className="rounded-base bg-elevated border border-secBorder px-3">
              {detailRows.map((row, index) => (
                <View
                  key={row.label}
                  className={cn(
                    "flex-row items-start justify-between gap-3 py-2.5",
                    index > 0 && "border-t border-secBorder",
                  )}
                >
                  <Text className="text-sm text-secText">{row.label}</Text>
                  <Text
                    className="flex-1 text-sm font-semibold text-text text-right"
                    numberOfLines={2}
                  >
                    {row.value}
                  </Text>
                </View>
              ))}
            </View>

            <View className="flex-row gap-2.5">
              <AppButton
                className="flex-1"
                variant="secondary"
                size="sm"
                label={t("owner.callPassenger")}
                icon="phone"
                iconPosition="left"
                onPress={() => showToast("info", t("owner.callPassenger"), detail.phone)}
              />
              <AppButton
                className="flex-1"
                variant="danger"
                size="sm"
                label={t("owner.removeShort")}
                icon="person-remove"
                iconPosition="left"
                onPress={() => {
                  const booking = detail;
                  setDetail(null);
                  setRemoveTarget(booking);
                }}
              />
            </View>
          </View>
        ) : null}
      </BottomSheet>

      {/* Free seat → add a mahalla walk-in with their details. */}
      <BottomSheet
        visible={addSheet}
        onClose={() => setAddSheet(false)}
        title={t("owner.addPassenger")}
        snapPoints={["92%"]}
      >
        <View className="gap-3">
          <Controller
            control={walkInControl}
            name="seatId"
            render={({ field }) => (
              <View>
                <Text className="text-2xs font-bold uppercase tracking-[0.9px] text-muted mb-1.5">
                  {t("owner.seatsHeading")}
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  {freeSeats.map((seat) => {
                    const active = field.value === seat.id;
                    return (
                      <Ripple
                        key={seat.id}
                        onPress={() => field.onChange(seat.id)}
                        accessibilityLabel={t("owner.seatPlain", { seat: seat.id })}
                        accessibilityState={{ selected: active }}
                        className={cn(
                          "rounded-base border px-4 py-2",
                          active ? "border-primary bg-primarySoft" : "border-border bg-card",
                        )}
                      >
                        <Text
                          className={cn(
                            "text-base-lg font-bold",
                            active ? "text-primary" : "text-text",
                          )}
                        >
                          {seat.id}
                        </Text>
                      </Ripple>
                    );
                  })}
                </View>
              </View>
            )}
          />

          <Controller
            control={walkInControl}
            name="name"
            render={({ field, fieldState }) => (
              <Field
                label={t("owner.fullName")}
                placeholder={t("owner.fullNamePlaceholder")}
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={fieldState.error?.message}
              />
            )}
          />
          <Controller
            control={walkInControl}
            name="phone"
            render={({ field }) => (
              <Field
                label={t("owner.mobileNumber")}
                placeholder="70 000 0000"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                prefix="+93"
                keyboardType="phone-pad"
              />
            )}
          />
          <Controller
            control={walkInControl}
            name="pickup"
            render={({ field }) => (
              <Field
                label={t("owner.mahalla")}
                placeholder={t("owner.mahallaPlaceholder")}
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                icon="place"
              />
            )}
          />

          <Controller
            control={walkInControl}
            name="luggage"
            render={({ field }) => (
              <View>
                <Text className="text-base-lg font-semibold text-text mb-2">
                  {t("owner.luggage")}
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  {LUGGAGE_OPTIONS.map((option) => {
                    const active = field.value === option;
                    return (
                      <Ripple
                        key={option}
                        onPress={() => field.onChange(option)}
                        accessibilityState={{ selected: active }}
                        accessibilityLabel={
                          option
                            ? t("payment.luggageBags", { count: Number(option) })
                            : t("payment.luggageNone")
                        }
                        className={cn(
                          "rounded-full border px-3.5 py-2",
                          active ? "border-primary bg-primarySoft" : "border-border bg-card",
                        )}
                      >
                        <Text
                          className={cn(
                            "text-sm font-semibold",
                            active ? "text-primary" : "text-secText",
                          )}
                        >
                          {option
                            ? t("payment.luggageBags", { count: Number(option) })
                            : t("payment.luggageNone")}
                        </Text>
                      </Ripple>
                    );
                  })}
                </View>
              </View>
            )}
          />

          <Controller
            control={walkInControl}
            name="note"
            render={({ field }) => (
              <Field
                label={t("owner.noteOptional")}
                placeholder={t("owner.notePlaceholder")}
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                multiline
              />
            )}
          />

          <Controller
            control={walkInControl}
            name="paid"
            render={({ field }) => (
              <View>
                <Text className="text-2xs font-bold uppercase tracking-[0.9px] text-muted mb-1.5">
                  {t("owner.payment")}
                </Text>
                <Segmented
                  options={[
                    { label: t("owner.paidNow"), value: "paid" },
                    { label: t("owner.payAtGate"), value: "unpaid" },
                  ]}
                  value={field.value ? "paid" : "unpaid"}
                  onChange={(value) => field.onChange(value === "paid")}
                />
              </View>
            )}
          />

          <AppButton
            label={t("owner.addPassengerSubmit")}
            icon="person-add"
            iconPosition="left"
            loading={addWalkIn.isPending}
            disabled={!wSeat}
            onPress={handleWalkInSubmit(submitWalkIn, onWalkInInvalid)}
          />
        </View>
      </BottomSheet>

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

function Legend({ tone, label }: { tone: string; label: string }) {
  return (
    <View className="flex-row items-center gap-1">
      <View className={cn("w-2.5 h-2.5 rounded-[2px]", tone)} />
      <Text className="text-2xs font-semibold text-secText">{label}</Text>
    </View>
  );
}
