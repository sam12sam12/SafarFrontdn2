import { getData, patchData } from "./client";
import type { DriverStats, OwnerStats, PassengerProfile } from "./types";

export type StatsRange = "week" | "month" | "year";

/** Both dashboards are real aggregates over the database: revenue, seats sold,
 * fill rate, directions and the weekly series come from grouped SQL. */
export async function getOwnerStats(range: StatsRange): Promise<OwnerStats> {
  return getData<OwnerStats>("/stats/owner", { range });
}

export async function getDriverStats(range: StatsRange): Promise<DriverStats> {
  return getData<DriverStats>("/stats/driver", { range });
}

// ── The signed-in account's own profile ──
export async function getProfile(): Promise<PassengerProfile> {
  return getData<PassengerProfile>("/users/me");
}

export type UpdateProfileInput = { name: string; phone: string; email: string };

export async function updateProfile(input: UpdateProfileInput): Promise<PassengerProfile> {
  return patchData<PassengerProfile>("/users/me", input);
}
