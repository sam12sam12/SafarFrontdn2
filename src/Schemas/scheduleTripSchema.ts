import type { DefaultValues } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";

import { DEMO_TODAY } from "@/lib/dates";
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
    extra: z.string(),
    driverId: z
      .string()
      .optional()
      .refine((value) => Boolean(value), t("owner.driverRequiredBody")),
    boarding: z.string(),
    restStop: z.boolean(),
    openForBooking: z.boolean(),
    note: z.string().trim().optional(),
  });
}

export type ScheduleTripFormValues = z.infer<ReturnType<typeof useScheduleTripSchema>>;

export function getScheduleTripDefaults(): DefaultValues<ScheduleTripFormValues> {
  return {
    from: "Kandahar",
    to: "Kabul",
    service: "shared",
    date: DEMO_TODAY,
    departTime: "06:30",
    departPeriod: "AM",
    price: "1200",
    extra: "150",
    driverId: undefined,
    boarding: "Aino Mina Terminal · Gate 3",
    restStop: true,
    openForBooking: true,
    note: "",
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
    driverId: values.driverId,
    boardingPoint: values.boarding,
    dropOffPoint: values.to === "Kabul" ? "Company Chowk Terminal" : "Aino Mina Terminal",
    draft: !values.openForBooking,
    note: values.note?.trim() || undefined,
    restStop: values.restStop,
  };
}
