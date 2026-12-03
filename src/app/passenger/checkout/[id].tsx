import { zodResolver } from "@hookform/resolvers/zod";
import { useLocalSearchParams, useRouter } from "expo-router";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { Controller, type FieldErrors, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { RefreshControl, Text, TextInput, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useCSSVariable } from "uniwind";

import {
  type CheckoutFormValues,
  getCheckoutDefaults,
  toCreateBookingInput,
  useCheckoutSchema,
} from "@/Schemas/checkoutSchema";
import { BookedSeatCard } from "@/components/passenger/BookedSeatCard";
import { TripSummaryCard } from "@/components/passenger/TripSummaryCard";
import { PaymentSkeleton } from "@/components/skeletons/PassengerSkeletons";
import { AppButton } from "@/components/ui/AppButton";
import { AppHeader } from "@/components/ui/AppHeader";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { Field } from "@/components/ui/Field";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import { Screen } from "@/components/ui/Screen";
import { SelectMenuSheet, type SelectOption } from "@/components/ui/SelectMenuSheet";
import { showToast } from "@/components/ui/Toast";
import type { PaymentMethod } from "@/lib/api/types";
import { useCreateBooking } from "@/lib/queries/bookingsQueries";
import { useDriver } from "@/lib/queries/driversQueries";
import { useDefaultPaymentMethod } from "@/lib/queries/passengersQueries";
import { useProfile } from "@/lib/queries/statsQueries";
import { useSeatMap, useTrip } from "@/lib/queries/tripsQueries";
import { dismissLoading, showLoading } from "@/Stores/useLoadingStore";
import { cn } from "@/utils/cn";
import { colors } from "@/utils/theme";

const METHODS: {
  value: PaymentMethod;
  titleKey: string;
  subKey: string;
  icon: IconName;
}[] = [
  { value: "hesabpay", titleKey: "payment.hesabpay", subKey: "payment.hesabpaySub", icon: "credit-card" },
  { value: "cash", titleKey: "payment.cash", subKey: "payment.cashSub", icon: "payments" },
];

export default function PaymentsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const [primary, card] = useCSSVariable(["--color-primary", "--color-card"]) as string[];
  const params = useLocalSearchParams<{ id: string; seats?: string }>();
  const seatIds = useMemo(
    () => (params.seats ?? "").split(",").filter(Boolean),
    [params.seats],
  );

  const tripQuery = useTrip(params.id);
  const seatsQuery = useSeatMap(params.id);
  const profileQuery = useProfile();
  const { data: trip } = tripQuery;
  const { data: seats } = seatsQuery;
  const { data: profile } = profileQuery;
  const { data: defaultPayment } = useDefaultPaymentMethod();
  const { data: driver } = useDriver(trip?.driverId);
  const createBooking = useCreateBooking();
  const schema = useCheckoutSchema();

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(schema),
    defaultValues: getCheckoutDefaults(profile?.name, defaultPayment),
  });

  // The profile and the saved default payment method load async — each
  // backfills its field once, but only before the passenger has touched it.
  const namePrefilled = useRef(false);
  const paymentPrefilled = useRef(false);
  useEffect(() => {
    if (profile && !namePrefilled.current) {
      setValue("name", profile.name);
      namePrefilled.current = true;
    }
  }, [profile, setValue]);
  useEffect(() => {
    if (defaultPayment && !paymentPrefilled.current) {
      setValue("payment", defaultPayment);
      paymentPrefilled.current = true;
    }
  }, [defaultPayment, setValue]);

  const watchedName = useWatch({ control, name: "name" });
  const passengerName = watchedName?.trim() || profile?.name || "";

  const [luggageSheet, setLuggageSheet] = useState(false);

  const selectedSeats = useMemo(
    () => (seats ?? []).filter((seat) => seatIds.includes(seat.id)),
    [seats, seatIds],
  );
  const total = selectedSeats.reduce((sum, seat) => sum + seat.price, 0);
  const usd = (total / 70.22).toFixed(2);

  const LUGGAGE_OPTIONS: SelectOption<string>[] = ["0", "1", "2", "3", "4"].map((count) => ({
    value: count,
    label:
      count === "0"
        ? t("payment.luggageNone")
        : t("payment.luggageBags", { count: Number(count) }),
    icon: count === "0" ? "luggage" : "work",
  }));
  const luggageLabel = (luggage: string) =>
    luggage === "0"
      ? t("payment.luggageNone")
      : t("payment.luggageBags", { count: Number(luggage) });

  const [confirmVisible, setConfirmVisible] = useState(false);
  const [pendingValues, setPendingValues] = useState<CheckoutFormValues | null>(null);

  const requestConfirm = (values: CheckoutFormValues) => {
    if (!trip || selectedSeats.length === 0) return;
    setPendingValues(values);
    setConfirmVisible(true);
  };

  const onInvalid = (errors: FieldErrors<CheckoutFormValues>) => {
    if (errors.payment) {
      showToast("warning", t("payment.selectMethod"), t("payment.selectMethodSub"));
    } else if (errors.name) {
      showToast("error", t("payment.passengerDetails"), t("payment.fullName"));
    }
  };

  const submit = async () => {
    if (!trip || !pendingValues) return;
    setConfirmVisible(false);
    const payment = pendingValues.payment as PaymentMethod;

    showLoading(payment === "hesabpay" ? "Authorizing HesabPay…" : "Reserving seats…");
    try {
      const booking = await createBooking.mutateAsync(
        toCreateBookingInput(trip.id, seatIds, pendingValues, luggageLabel(pendingValues.luggage)),
      );
      dismissLoading();
      router.replace({
        pathname: "/passenger/confirmed/[id]",
        params: { id: booking.id },
      });
    } catch {
      dismissLoading();
      showToast("error", t("payment.failedTitle"), t("payment.failedBody"));
    }
  };

  return (
    <Screen
      scroll={false}
      contentClassName="pb-52"
      footer={
        trip ? (
          <View className="bg-card border-t border-border px-4 pt-3" style={{ paddingBottom: 16 }}>
            <View className="flex-row items-end justify-between">
              <View>
                <Text className="text-xl font-bold text-text">{t("payment.totalAmount")}</Text>
                <Text className="text-xs text-secText mt-0.5">
                  {t("payment.equivalent", { usd })}
                </Text>
              </View>
              <View className="flex-row items-baseline gap-1">
                <Text className="text-2xl font-bold text-primary">
                  {total.toLocaleString("en-US")}
                </Text>
                <Text className="text-sm font-bold text-primary">{t("common.afn")}</Text>
              </View>
            </View>

            <AppButton
              label={t("payment.confirm")}
              onPress={handleSubmit(requestConfirm, onInvalid)}
              loading={createBooking.isPending}
              disabled={createBooking.isPending}
              className="mt-3"
            />
          </View>
        ) : null
      }
    >
      <AppHeader title={t("payment.title")} />

      {tripQuery.isLoading || seatsQuery.isLoading || !trip ? (
        <PaymentSkeleton />
      ) : (
        <KeyboardAwareScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          bottomOffset={24}
          contentContainerClassName="px-4 gap-3 pb-52"
          refreshControl={
            <RefreshControl
              refreshing={tripQuery.isRefetching || profileQuery.isRefetching}
              onRefresh={() => {
                tripQuery.refetch();
                profileQuery.refetch();
              }}
              tintColor={primary}
              colors={[primary]}
              progressBackgroundColor={card}
            />
          }
        >
          <Card>
            <View className="flex-row items-start justify-between">
              <View className="flex-1 pr-2">
                <Text className="text-xl font-bold text-text">{t("payment.passengerDetails")}</Text>
                <Text className="text-xs text-secText mt-0.5">{t("payment.passengerSub")}</Text>
              </View>
              <Badge label={t("payment.primary")} tone="blue" />
            </View>

            <Text className="text-2xs font-bold uppercase tracking-[0.9px] text-muted mt-4 mb-1.5">
              {t("payment.fullName")}
            </Text>
            <Controller
              control={control}
              name="name"
              render={({ field, fieldState }) => (
                <InputShell icon="badge" error={fieldState.error?.message}>
                  <TextInput
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    placeholder={t("payment.namePlaceholder")}
                    placeholderTextColor={colors.placeholder}
                    className="flex-1 text-base-lg font-semibold text-text"
                  />
                </InputShell>
              )}
            />

            <View className="flex-row gap-2.5 mt-3">
              <View className="flex-1">
                <Text className="text-2xs font-bold uppercase tracking-[0.9px] text-muted mb-1.5">
                  {t("payment.phone")}
                </Text>
                <Controller
                  control={control}
                  name="phone"
                  render={({ field, fieldState }) => (
                    <InputShell icon="phone" error={fieldState.error?.message}>
                      <TextInput
                        value={field.value}
                        onChangeText={field.onChange}
                        onBlur={field.onBlur}
                        keyboardType="phone-pad"
                        placeholder={t("payment.phonePlaceholder")}
                        placeholderTextColor={colors.placeholder}
                        className="flex-1 text-base-lg font-semibold text-text"
                      />
                    </InputShell>
                  )}
                />
              </View>
              <View className="flex-1">
                <Text className="text-2xs font-bold uppercase tracking-[0.9px] text-muted mb-1.5">
                  {t("payment.tazkira")}
                </Text>
                <Controller
                  control={control}
                  name="tazkira"
                  render={({ field, fieldState }) => (
                    <InputShell icon="fingerprint" error={fieldState.error?.message}>
                      <TextInput
                        value={field.value}
                        onChangeText={field.onChange}
                        onBlur={field.onBlur}
                        placeholder={t("payment.tazkiraPlaceholder")}
                        placeholderTextColor={colors.placeholder}
                        className="flex-1 text-base-lg font-semibold text-text"
                      />
                    </InputShell>
                  )}
                />
              </View>
            </View>

            <View className="mt-4">
              <Text className="text-2xs font-bold uppercase tracking-[0.9px] text-muted mb-1.5">
                {t("payment.luggage")}
              </Text>
              <Controller
                control={control}
                name="luggage"
                render={({ field }) => (
                  <>
                    <Ripple
                      onPress={() => setLuggageSheet(true)}
                      accessibilityLabel={t("payment.luggage")}
                      className="flex-row items-center gap-2 rounded-base bg-elevated border border-secBorder px-2.5 py-2.5"
                    >
                      <Icon name="luggage" size={16} color={colors.secText} />
                      <Text className="flex-1 text-base-lg font-semibold text-text">
                        {luggageLabel(field.value)}
                      </Text>
                      <Icon name="expand-more" size={18} color={colors.secText} />
                    </Ripple>
                    <SelectMenuSheet
                      visible={luggageSheet}
                      onClose={() => setLuggageSheet(false)}
                      title={t("payment.luggage")}
                      options={LUGGAGE_OPTIONS}
                      value={field.value}
                      onSelect={field.onChange}
                    />
                  </>
                )}
              />
            </View>

            <Controller
              control={control}
              name="note"
              render={({ field }) => (
                <Field
                  className="mt-3"
                  label={t("payment.note")}
                  placeholder={t("payment.notePlaceholder")}
                  value={field.value ?? ""}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  multiline
                />
              )}
            />
          </Card>

          <View className="flex-row items-center gap-2 mt-1 px-1">
            <Icon name="credit-card" size={18} color={colors.primary} />
            <Text className="text-base-lg font-bold text-text">{t("payment.method")}</Text>
          </View>

          <Controller
            control={control}
            name="payment"
            render={({ field }) => (
              <>
                {METHODS.map((method) => {
                  const active = field.value === method.value;
                  return (
                    <Ripple
                      key={method.value}
                      onPress={() => field.onChange(method.value)}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: active }}
                      accessibilityLabel={t(method.titleKey)}
                      className={cn(
                        "flex-row items-start gap-2.5 rounded-lg border bg-card px-3.5 py-3.5",
                        active ? "border-primary" : "border-border",
                      )}
                    >
                      <View
                        className={cn(
                          "w-5 h-5 rounded-full border items-center justify-center mt-0.5",
                          active ? "border-primary" : "border-secBorder",
                        )}
                      >
                        {active ? <View className="w-2.5 h-2.5 rounded-full bg-primary" /> : null}
                      </View>
                      <View className="flex-1">
                        <Text className="text-base font-bold text-text">{t(method.titleKey)}</Text>
                        <Text className="text-xs text-secText mt-1 leading-4">{t(method.subKey)}</Text>
                      </View>
                      <View className="mt-0.5">
                        <Icon name={method.icon} size={19} color={colors.secText} />
                      </View>
                    </Ripple>
                  );
                })}
                {errors.payment ? (
                  <Text className="text-sm text-error px-1">{errors.payment.message}</Text>
                ) : null}
              </>
            )}
          />

          <TripSummaryCard trip={trip} driver={driver ?? undefined} />

          <BookedSeatCard
            seat={selectedSeats[0]?.id ?? seatIds[0] ?? "02"}
            name={passengerName || "—"}
          />
        </KeyboardAwareScrollView>
      )}

      <ConfirmationModal
        visible={confirmVisible}
        title={t("payment.confirmTitle")}
        description={t("payment.confirmMessage", {
          count: selectedSeats.length,
          amount: total.toLocaleString("en-US"),
        })}
        confirmLabel={t("payment.confirm")}
        onConfirm={submit}
        onCancel={() => setConfirmVisible(false)}
      />
    </Screen>
  );
}

function InputShell({
  icon,
  error,
  children,
}: {
  icon: IconName;
  error?: string;
  children: ReactNode;
}) {
  return (
    <View>
      <View
        className={cn(
          "flex-row items-center gap-2 rounded-base bg-elevated border px-3 py-1",
          error ? "border-error" : "border-secBorder",
        )}
      >
        <Icon name={icon} size={16} color={error ? colors.error : colors.secText} />
        {children}
      </View>
      {error ? <Text className="text-sm text-error mt-1.5">{error}</Text> : null}
    </View>
  );
}
