import type { DefaultValues } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";

import type { Booking } from "@/lib/api/types";

export function usePassengerSchema() {
  const { t } = useTranslation();

  return z.object({
    seats: z.array(z.string()).min(1, t("owner.seatRequiredBody")),
    name: z.string().trim().min(2, t("owner.nameRequiredBody")),
    phone: z.string().trim(),
    pickup: z.string(),
    luggage: z.string(),
    note: z.string(),
    paid: z.boolean(),
  });
}

export type PassengerFormValues = z.infer<ReturnType<typeof usePassengerSchema>>;

/** Luggage is stored as the label the passenger app shows ("2 Bags"), so the
 * edit form reads the bag count back out of it. */
function luggageCount(label?: string): string {
  const match = label?.match(/\d+/);
  return match ? match[0] : "";
}

export function getPassengerDefaults(
  booking?: Booking | null,
  fallbackSeat?: string,
  pickup = "",
): DefaultValues<PassengerFormValues> {
  return {
    seats: booking?.seats ?? (fallbackSeat ? [fallbackSeat] : []),
    name: booking?.passengerName ?? "",
    phone: booking?.phone ?? "",
    pickup: booking?.pickup ?? pickup,
    luggage: luggageCount(booking?.luggage),
    note: booking?.note ?? "",
    paid: booking ? booking.paymentStatus === "paid" : true,
  };
}
