import type { Booking, DriverTripDetail, Trip } from "./types";
import { getData, patchData, postData } from "./client";

export type DriverTripFilter = "upcoming" | "completed" | "all";
export type DriverTripStatus = "boarding" | "on-road" | "completed";
export type DriverSeatState = "boarded" | "no_show" | "pending";

export async function getMyDriverTrips(
  status: DriverTripFilter = "all",
): Promise<Trip[]> {
  return getData<Trip[]>("/drivers/me/trips", { status });
}

export async function getMyDriverTrip(tripId: string): Promise<DriverTripDetail> {
  return getData<DriverTripDetail>(`/drivers/me/trips/${tripId}`);
}

export async function setDriverTripStatus(
  tripId: string,
  status: DriverTripStatus,
): Promise<Trip> {
  return patchData<Trip>(`/drivers/me/trips/${tripId}/status`, { status });
}

export async function setDriverSeatState(
  bookingId: string,
  seatId: string,
  state: DriverSeatState,
): Promise<{ seatId: string; state: DriverSeatState }> {
  return patchData<{ seatId: string; state: DriverSeatState }>(
    `/drivers/me/bookings/${bookingId}/seats/${seatId}`,
    { state },
  );
}

export async function collectDriverCash(bookingId: string): Promise<Booking> {
  return postData<Booking>(`/drivers/me/bookings/${bookingId}/collect-cash`);
}
