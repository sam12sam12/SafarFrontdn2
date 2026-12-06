import type { BookingStatus, City, ServiceType, TripStatus } from "@/lib/api/types";

export type TripFilter = {
  from?: City;
  to?: City;
  service?: ServiceType;
  date?: string;
  status?: TripStatus[];
};

/**
 * Query key factory — grouped by domain, each with a shared `all` root so a
 * whole domain (or one of its children) can be invalidated/refetched together.
 */
export const QUERY_KEYS = {
  trips: {
    all: ["trips"] as const,
    list: (filter?: TripFilter) => ["trips", "list", filter ?? {}] as const,
    detail: (tripId: string) => ["trips", "detail", tripId] as const,
    seats: (tripId: string) => ["trips", "seats", tripId] as const,
    bookings: (tripId: string) => ["trips", "bookings", tripId] as const,
  },
  bookings: {
    all: ["bookings"] as const,
    list: (scope: "passenger" | "owner", status?: BookingStatus | "all") =>
      ["bookings", "list", scope, status ?? "all"] as const,
    detail: (bookingId: string) => ["bookings", "detail", bookingId] as const,
  },
  drivers: {
    all: ["drivers"] as const,
    list: (status?: string) => ["drivers", "list", status ?? "all"] as const,
    detail: (driverId: string) => ["drivers", "detail", driverId] as const,
  },
  driverApp: {
    all: ["driverApp"] as const,
    trips: (filter: string) => ["driverApp", "trips", filter] as const,
    trip: (tripId: string) => ["driverApp", "trip", tripId] as const,
  },
  stats: {
    all: ["stats"] as const,
    owner: (range: string) => ["stats", "owner", range] as const,
    driver: (range: string, driverId = "me") => ["stats", "driver", driverId, range] as const,
  },
  payouts: {
    all: ["payouts"] as const,
    driver: (driverId: string) => ["payouts", "driver", driverId] as const,
  },
  profile: ["profile"] as const,
  savedPassengers: ["passengers", "saved"] as const,
  defaultPayment: ["payment", "default"] as const,
  notifications: {
    all: ["notifications"] as const,
    list: (role: string) => ["notifications", "list", role] as const,
    preferences: ["notifications", "preferences"] as const,
  },
  support: {
    all: ["support"] as const,
    list: () => ["support", "list"] as const,
    detail: (conversationId: string) => ["support", "detail", conversationId] as const,
  },
} as const;
