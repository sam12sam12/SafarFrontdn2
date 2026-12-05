import type { Booking, Trip } from "@/lib/api/types";
import { to24Hour } from "@/lib/format";

const stamp = (dateISO: string, time: string) => {
  const [hour, minute] = time.split(":").map(Number);
  return `${dateISO.replace(/-/g, "")}T${String(hour).padStart(2, "0")}${String(minute).padStart(2, "0")}00`;
};

const addDay = (dateISO: string) => {
  const [year, month, day] = dateISO.split("-").map(Number);
  const next = new Date(year, month - 1, day + 1);
  return `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}-${String(
    next.getDate(),
  ).padStart(2, "0")}`;
};

/** Google Calendar template link, in Kabul local time. It opens in the browser
 * or the Calendar app; no calendar permission is requested. */
export function buildCalendarUrl(booking: Booking, trip: Trip, title: string, details: string) {
  const startTime = to24Hour(trip.departTime, trip.departPeriod);
  const endTime = to24Hour(trip.arriveTime, trip.arrivePeriod);
  const endDate = endTime <= startTime ? addDay(trip.date) : trip.date;
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${stamp(trip.date, startTime)}/${stamp(endDate, endTime)}`,
    ctz: "Asia/Kabul",
    details,
    location: trip.boardingPoint,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
