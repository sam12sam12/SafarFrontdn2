import { getData, patchData, postData } from "./client";
import { toTrip, type TripDTO } from "./mappers";
import type { Booking, City, Seat, ServiceType, Trip, TripStatus } from "./types";

export type TripFilter = {
  from?: City;
  to?: City;
  service?: ServiceType;
  date?: string;
  status?: Trip["status"][];
};

export async function getTrips(filter: TripFilter = {}): Promise<Trip[]> {
  const rows = await getData<TripDTO[]>("/trips", {
    ...(filter.from ? { from: filter.from } : {}),
    ...(filter.to ? { to: filter.to } : {}),
    ...(filter.service ? { service: filter.service } : {}),
    ...(filter.date ? { date: filter.date } : {}),
    ...(filter.status?.length ? { status: filter.status.join(",") } : {}),
  });
  return rows.map(toTrip);
}

export async function getTrip(tripId: string): Promise<Trip> {
  return toTrip(await getData<TripDTO>(`/trips/${tripId}`));
}

export async function getTripSeats(tripId: string): Promise<Seat[]> {
  return getData<Seat[]>(`/trips/${tripId}/seats`);
}

/** Owner manifest for one departure, scoped by the API. */
export async function getTripBookings(tripId: string): Promise<Booking[]> {
  return getData<Booking[]>(`/trips/${tripId}/bookings`);
}

export async function setTripStatus(tripId: string, status: TripStatus): Promise<Trip> {
  return toTrip(await patchData<TripDTO>(`/trips/${tripId}`, { status }));
}

export type ScheduleTripInput = {
  from: City;
  to: City;
  date: string;
  departTime: string;
  arriveTime: string;
  departPeriod: "AM" | "PM";
  arrivePeriod: "AM" | "PM";
  service: ServiceType;
  price: number;
  /** Shared trips only: fare of seat 01, the one with extra legroom. */
  frontSeatPrice?: number;
  driverId?: string;
  boardingPoint: string;
  dropOffPoint: string;
  draft?: boolean;
  note?: string;
  restStop?: boolean;
};

export async function scheduleTrip(input: ScheduleTripInput): Promise<Trip> {
  // No departure exists without a car and a driver — the API enforces the
  // same rule; this is just the earlier, clearer failure.
  if (!input.driverId) throw new Error("A driver is required to schedule a trip");

  return toTrip(await postData<TripDTO>("/trips", {
    from: input.from,
    to: input.to,
    date: input.date,
    departTime: input.departTime,
    departPeriod: input.departPeriod,
    arriveTime: input.arriveTime,
    arrivePeriod: input.arrivePeriod,
    service: input.service,
    price: input.price,
    ...(input.frontSeatPrice ? { frontSeatPrice: input.frontSeatPrice } : {}),
    driverId: input.driverId,
    boardingPoint: input.boardingPoint,
    dropOffPoint: input.dropOffPoint,
    ...(input.draft ? { draft: true } : {}),
    ...(input.note ? { note: input.note } : {}),
  }));
}

export type UpdateTripInput = {
  tripId: string;
  date?: string;
  departTime?: string;
  departPeriod?: "AM" | "PM";
  arriveTime?: string;
  arrivePeriod?: "AM" | "PM";
  price?: number;
  boardingPoint?: string;
};

export async function updateTrip({ tripId, ...patch }: UpdateTripInput): Promise<Trip> {
  return toTrip(await patchData<TripDTO>(`/trips/${tripId}`, {
    ...(patch.date ? { date: patch.date } : {}),
    ...(patch.departTime ? { departTime: patch.departTime } : {}),
    ...(patch.departPeriod ? { departPeriod: patch.departPeriod } : {}),
    ...(patch.arriveTime ? { arriveTime: patch.arriveTime } : {}),
    ...(patch.arrivePeriod ? { arrivePeriod: patch.arrivePeriod } : {}),
    ...(typeof patch.price === "number" && patch.price > 0 ? { price: patch.price } : {}),
    ...(patch.boardingPoint ? { boardingPoint: patch.boardingPoint } : {}),
  }));
}

export async function assignTripDriver(tripId: string, driverId: string): Promise<Trip> {
  return toTrip(await patchData<TripDTO>(`/trips/${tripId}/driver`, { driverId }));
}
