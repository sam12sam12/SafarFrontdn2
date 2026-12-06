import { deleteData, getData, patchData } from "./client";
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

/** One roster driver's month, for an owner/admin. */
export async function getDriverStatsForOwner(
  driverId: string,
  range: StatsRange,
): Promise<DriverStats> {
  return getData<DriverStats>(`/stats/drivers/${driverId}`, { range });
}

// ── The signed-in account's own profile ──
export async function getProfile(): Promise<PassengerProfile> {
  return getData<PassengerProfile>("/users/me");
}

export type UpdateProfileInput = { name: string; phone: string; email: string };

export async function updateProfile(input: UpdateProfileInput): Promise<PassengerProfile> {
  return patchData<PassengerProfile>("/users/me", input);
}

/** Store-compliance deletion: the profile and sign-in identities go, while
 * the agency's anonymised booking records remain for reconciliation. */
export async function deleteAccount(): Promise<{ deleted: true }> {
  return deleteData<{ deleted: true }>("/users/me");
}
