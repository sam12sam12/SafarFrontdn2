import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import { AppButton } from "@/components/ui/AppButton";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { DatePickerSheet } from "@/components/ui/DatePickerSheet";
import { Field } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import { TimeField, type Period } from "@/components/ui/TimeField";
import type { Trip } from "@/lib/api/types";
import { formatLongDate } from "@/lib/dates";
import { colors } from "@/utils/theme";

type Props = {
  trip: Trip;
  date: string;
  onChangeDate: (value: string) => void;
  departTime: string;
  departPeriod: Period;
  onChangeDepartTime: (value: string) => void;
  onChangeDepartPeriod: (period: Period) => void;
  arriveTime: string;
  arrivePeriod: Period;
  onChangeArriveTime: (value: string) => void;
  onChangeArrivePeriod: (period: Period) => void;
  price: string;
  onChangePrice: (value: string) => void;
  boardingPoint: string;
  onChangeBoardingPoint: (value: string) => void;
  onCancelTrip: () => void;
};

/**
 * Step 1 of the edit wizard — the same slot the schedule wizard's core-info
 * step fills, with one difference: a trip that already exists keeps its route
 * and its shared/VIP service, because bookings are priced against them. Those
 * two read as a locked summary; the date, the two times, the fare and the
 * boarding point stay editable.
 */
export default function TripInfoStep({
  trip,
  date,
  onChangeDate,
  departTime,
  departPeriod,
  onChangeDepartTime,
  onChangeDepartPeriod,
  arriveTime,
  arrivePeriod,
  onChangeArriveTime,
  onChangeArrivePeriod,
  price,
  onChangePrice,
  boardingPoint,
  onChangeBoardingPoint,
  onCancelTrip,
}: Props) {
  const { t, i18n } = useTranslation();
  const [dateSheet, setDateSheet] = useState(false);

  const cityName = (city: Trip["from"]) => t(`common.${city.toLowerCase()}`);

  return (
    <KeyboardAwareScrollView
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      bottomOffset={24}
      contentContainerClassName="px-4 pb-8 gap-3"
    >
      <Card className="gap-3">
        <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted">
          {t("owner.sectionRoute")}
        </Text>

        <View className="flex-row items-center gap-2 rounded-base border border-border bg-elevated px-3 py-3">
          <View className="flex-1">
            <Text className="text-base-lg font-bold text-text" numberOfLines={1}>
              {cityName(trip.from)} → {cityName(trip.to)}
            </Text>
            <Text className="text-2xs text-secText mt-0.5" numberOfLines={1}>
              {trip.duration} · {trip.distanceKm} km
            </Text>
          </View>
          <Badge
            label={trip.service === "vip" ? t("driver.vipFamily") : t("driver.shared")}
            tone={trip.service === "vip" ? "violet" : "blue"}
            compact
          />
          <Icon name="lock" size={15} color={colors.muted} />
        </View>
        <Text className="text-sm text-muted">{t("owner.routeLocked")}</Text>

        <View className="h-[1px] bg-border" />

        <Text className="text-base-lg font-semibold text-text">{t("owner.dateLabel")}</Text>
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

        <TimeField
          label={t("owner.departureTime")}
          value={departTime}
          period={departPeriod}
          onChangeValue={onChangeDepartTime}
          onChangePeriod={onChangeDepartPeriod}
        />
        <TimeField
          label={t("owner.arrivalTime")}
          value={arriveTime}
          period={arrivePeriod}
          onChangeValue={onChangeArriveTime}
          onChangePeriod={onChangeArrivePeriod}
        />
      </Card>

      <Card className="gap-3">
        <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted">
          {t("owner.sectionFare")}
        </Text>

        <Field
          label={
            trip.service === "vip" ? t("owner.wholeCarFare") : t("owner.pricePerSeat")
          }
          value={price}
          onChangeText={onChangePrice}
          keyboardType="number-pad"
          right={<Text className="text-sm font-semibold text-muted">{t("common.afn")}</Text>}
        />
        <Text className="text-sm text-muted">{t("owner.fareChangeHint")}</Text>

        <Field
          label={t("owner.boardingPoint")}
          value={boardingPoint}
          onChangeText={onChangeBoardingPoint}
          icon="place"
          placeholder={t("owner.mahallaPlaceholder")}
        />
      </Card>

      <View className="mt-3">
        <AppButton
          label={t("owner.cancelTrip")}
          variant="danger"
          icon="cancel"
          iconPosition="left"
          onPress={onCancelTrip}
        />
      </View>

      <DatePickerSheet
        visible={dateSheet}
        onClose={() => setDateSheet(false)}
        value={date || trip.date}
        onChange={onChangeDate}
      />
    </KeyboardAwareScrollView>
  );
}
