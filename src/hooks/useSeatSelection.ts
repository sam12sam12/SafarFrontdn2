import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { showToast } from "@/components/ui/Toast";
import type { Seat } from "@/lib/api/types";

/** Seat picking, including the "up to 4 seats per booking" rule and the first
 * sensible default (seat 02 if free, otherwise the first free seat). Pass
 * `initial` when editing an existing request: its own seats become the
 * selection instead of a suggested one. */
export function useSeatSelection(seats: Seat[] | undefined, maxSeats: number, initial?: string[]) {
  const { t } = useTranslation();
  const preferredId = useMemo(() => {
    const preferred =
      seats?.find((seat) => seat.id === "02" && seat.status === "available") ??
      seats?.find((seat) => seat.status === "available");
    return preferred?.id ?? null;
  }, [seats]);

  // The seats the request already asked for, minus any that were sold while
  // it waited — a lost seat belongs in the notice, not in the selection.
  const fallback = useMemo(() => {
    if (initial) {
      if (!seats) return initial;
      return initial.filter((id) =>
        seats.some((seat) => seat.id === id && seat.status === "available"),
      );
    }
    return preferredId ? [preferredId] : [];
  }, [initial, preferredId, seats]);

  // `null` means the passenger has not chosen yet, so the fallback is used.
  // The moment they toggle, their own list (even an empty one) wins.
  const [picked, setPicked] = useState<string[] | null>(null);
  const selected = picked ?? fallback;

  const toggle = (seat: Seat) => {
    if (seat.status !== "available") return;
    setPicked((currentPicked) => {
      const current = currentPicked ?? fallback;
      if (current.includes(seat.id)) return current.filter((id) => id !== seat.id);
      if (maxSeats === 1) return [seat.id];
      if (current.length >= maxSeats) {
        showToast(
          "warning",
          t("seats.noSeat"),
          t("seats.seatCount", {
            count: maxSeats,
            seat: current[0],
            seats: current.join(", "),
          }),
        );
        return current;
      }
      return [...current, seat.id];
    });
  };

  const seatList = useMemo(() => seats ?? [], [seats]);
  const selectedSeats = seatList.filter((seat) => selected.includes(seat.id));
  const total = selectedSeats.reduce((sum, seat) => sum + seat.price, 0);

  const seatById = useMemo(
    () => (id: string) => seatList.find((seat) => seat.id === id),
    [seatList],
  );

  const summary =
    selected.length === 0
      ? t("seats.noSeat")
      : t("seats.seatCount", {
          count: selected.length,
          seat: selected[0],
          seats: selected.join(", "),
        });

  return { selected, toggle, selectedSeats, total, seatById, summary };
}
