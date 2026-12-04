import type { TFunction } from "i18next";
import type { DefaultValues } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";

import { addDaysISO, DEMO_TODAY } from "@/lib/dates";
import type { ScheduleTripInput } from "@/lib/queries/tripsQueries";

export function useScheduleTripSchema() {
  const { t } = useTranslation();

  return z.object({
    from: z.enum(["Kandahar", "Kabul"]),
    to: z.enum(["Kandahar", "Kabul"]),
    service: z.enum(["shared", "vip"]),
    date: z.string(),
    departTime: z.string(),
    departPeriod: z.enum(["AM", "PM"]),
    price: z.string().refine((value) => Number(value) >= 100, t("owner.checkFareBody")),
    frontSeat: z.string(),
    driverId: z
      .string()
      .optional()
      .refine((value) => Boolean(value), t("owner.driverRequiredBody")),
    boarding: z.string().refine((value) => value.trim().length > 2, t("owner.locationRequired")),
    dropoff: z.string().refine((value) => value.trim().length > 2, t("owner.locationRequired")),
  });
}

export type ScheduleTripFormValues = z.infer<ReturnType<typeof useScheduleTripSchema>>;

/** Both points start on the agency address of their city — the owner only
 * edits them when the car leaves from somewhere else. */
export function getScheduleTripDefaults(t: TFunction): DefaultValues<ScheduleTripFormValues> {
  // The form opens on the 06:30 departure; once that time has passed, opening
  // on today would pre-fill a departure that has already left.
  const now = new Date();
  const firstDepartureGone = now.getHours() * 60 + now.getMinutes() >= 6 * 60 + 30;
  return {
    from: "Kandahar",
    to: "Kabul",
    service: "shared",
    date: firstDepartureGone ? addDaysISO(DEMO_TODAY, 1) : DEMO_TODAY,
    departTime: "06:30",
    departPeriod: "AM",
    price: "1200",
    frontSeat: "150",
    driverId: undefined,
    boarding: String(t("owner.agencyKandahar")),
    dropoff: String(t("owner.agencyKabul")),
  };
}

export function toScheduleTripInput(values: ScheduleTripFormValues): ScheduleTripInput {
  return {
    from: values.from,
    to: values.to,
    date: values.date,
    departTime: values.departTime.includes(":")
      ? values.departTime
      : `${values.departTime.padStart(2, "0")}:00`,
    arriveTime: "01:15",
    departPeriod: values.departPeriod,
    arrivePeriod: "PM",
    service: values.service,
    price: Number(values.price),
    frontSeatPrice: Number(values.frontSeat) || undefined,
    driverId: values.driverId,
    boardingPoint: values.boarding.trim(),
    dropOffPoint: values.dropoff.trim(),
  };
}
