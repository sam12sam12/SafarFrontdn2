import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { Controller, type FieldErrors, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import {
  getPassengerDefaults,
  type PassengerFormValues,
  usePassengerSchema,
} from "@/Schemas/passengerSchema";
import { AppButton } from "@/components/ui/AppButton";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Field } from "@/components/ui/Field";
import { Ripple } from "@/components/ui/Ripple";
import { Segmented } from "@/components/ui/Segmented";
import { showToast } from "@/components/ui/Toast";
import type { Booking, Seat } from "@/lib/api/types";
import { useAddWalkInMutation, useUpdateBookingMutation } from "@/lib/queries/bookingsQueries";
import { cn } from "@/utils/cn";

const LUGGAGE_OPTIONS = ["", "1", "2", "3"];

type Props = {
  visible: boolean;
  onClose: () => void;
  tripId: string;
  /** An existing booking turns this into the edit form; absent = add a walk-in. */
  booking?: Booking | null;
  /** Seats still on sale — used to preselect and to offer a move. */
  freeSeats: Seat[];
  /** Seat tapped on the cabin map, so the form opens on that seat. */
  initialSeat?: string;
  defaultPickup: string;
};

/**
 * One sheet for both passenger corrections: adding a walk-in to an open seat,
 * and editing a passenger already on the manifest (name, phone, luggage, note,
 * payment, and which seat they sit in). A moved seat releases the old one and
 * reprices the booking against the trip's current fare.
 */
export default function PassengerSheet({
  visible,
  onClose,
  tripId,
  booking,
  freeSeats,
  initialSeat,
  defaultPickup,
}: Props) {
  const { t } = useTranslation();
  const schema = usePassengerSchema();
  const addWalkIn = useAddWalkInMutation();
  const updateBooking = useUpdateBookingMutation();
  const editing = Boolean(booking);

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { isSubmitting },
  } = useForm<PassengerFormValues>({
    resolver: zodResolver(schema),
    defaultValues: getPassengerDefaults(booking, initialSeat ?? freeSeats[0]?.id, defaultPickup),
  });

  const seats = useWatch({ control, name: "seats" }) ?? [];

  useEffect(() => {
    if (!visible) return;
    reset(getPassengerDefaults(booking, initialSeat ?? freeSeats[0]?.id, defaultPickup));
  }, [visible, booking, initialSeat, freeSeats, defaultPickup, reset]);

  // A passenger may move onto any open seat, plus the ones they already hold.
  const seatOptions = [
    ...freeSeats.map((seat) => seat.id),
    ...(booking?.seats ?? []),
  ]
    .filter((id, index, all) => all.indexOf(id) === index)
    .sort();

  const toggleSeat = (id: string) => {
    if (!editing) {
      setValue("seats", [id], { shouldValidate: true });
      return;
    }
    setValue(
      "seats",
      seats.includes(id) ? seats.filter((seat) => seat !== id) : [...seats, id],
      { shouldValidate: true },
    );
  };

  const onInvalid = (errors: FieldErrors<PassengerFormValues>) => {
    if (errors.name) {
      showToast("error", t("owner.nameRequired"), t("owner.nameRequiredBody"));
    } else if (errors.seats) {
      showToast("error", t("owner.seatRequired"), t("owner.seatRequiredBody"));
    }
  };

  const onSubmit = async (values: PassengerFormValues) => {
    const luggage = values.luggage
      ? t("payment.luggageBags", { count: Number(values.luggage) })
      : undefined;

    try {
      if (booking) {
        await updateBooking.mutateAsync({
          bookingId: booking.id,
          name: values.name,
          phone: values.phone,
          pickup: values.pickup,
          luggage,
          note: values.note,
          seats: values.seats,
          paid: values.paid,
        });
        showToast(
          "success",
          t("owner.passengerUpdated"),
          t("owner.passengerUpdatedSub", {
            name: values.name.trim(),
            seats: values.seats
              .map((seat) => t("driver.seat", { seat }))
              .join(", "),
          }),
        );
      } else {
        if (!values.seats[0]) {
          showToast("error", t("owner.seatRequired"), t("owner.seatRequiredBody"));
          return;
        }
        await addWalkIn.mutateAsync({
          tripId,
          seatId: values.seats[0],
          name: values.name,
          phone: values.phone,
          pickup: values.pickup,
          luggage,
          note: values.note,
          paid: values.paid,
        });
        showToast(
          "success",
          t("owner.passengerAdded"),
          t("owner.passengerAddedSub", { name: values.name.trim() }),
        );
      }
      onClose();
    } catch {
      showToast("error", t("owner.tryAgain"), t("owner.tryAgain"));
    }
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={editing ? t("owner.editPassenger") : t("owner.addPassenger")}
      snapPoints={["92%"]}
    >
      <View className="gap-3">
        {editing ? (
          <View className="flex-row items-start gap-2 rounded-base bg-primarySoft px-3 py-2.5">
            <Text className="flex-1 text-sm font-semibold text-primary">
              {t("owner.editPassengerHint")}
            </Text>
          </View>
        ) : null}

        <View>
          <Text className="text-2xs font-bold uppercase tracking-[0.9px] text-muted mb-1.5">
            {t("owner.seatsHeading")}
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {seatOptions.map((id) => {
              const active = seats.includes(id);
              const own = booking?.seats.includes(id);
              return (
                <Ripple
                  key={id}
                  onPress={() => toggleSeat(id)}
                  accessibilityLabel={t("owner.seatPlain", { seat: id })}
                  accessibilityState={{ selected: active }}
                  className={cn(
                    "rounded-base border px-4 py-2",
                    active ? "border-primarySolid bg-primarySoft" : "border-border bg-card",
                  )}
                >
                  <Text
                    className={cn(
                      "text-base-lg font-bold",
                      active ? "text-primary" : "text-text",
                    )}
                  >
                    {id}
                  </Text>
                  {own && !active ? (
                    <Text className="text-[9px] text-muted text-center">
                      {t("owner.currentSeat")}
                    </Text>
                  ) : null}
                </Ripple>
              );
            })}
          </View>
          <Text className="text-2xs text-secText mt-1.5">
            {editing ? t("owner.passengerSeatsHint") : null}
          </Text>
        </View>

        <Controller
          control={control}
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
          control={control}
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
          control={control}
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
          control={control}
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
                        active ? "border-primarySolid bg-primarySoft" : "border-border bg-card",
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
          control={control}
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
          control={control}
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
          label={editing ? t("owner.savePassenger") : t("owner.addPassengerSubmit")}
          icon={editing ? "check" : "person-add"}
          iconPosition="left"
          loading={isSubmitting || addWalkIn.isPending || updateBooking.isPending}
          disabled={seats.length === 0}
          onPress={handleSubmit(onSubmit, onInvalid)}
        />
      </View>
    </BottomSheet>
  );
}
