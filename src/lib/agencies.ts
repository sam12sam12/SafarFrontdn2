import type { City } from "@/lib/api/types";

/** Address of the agency terminal in each city — pre-fills the pickup and
 * drop-off points on the schedule form until the owner edits them. */
export function agencyKeyForCity(city: City) {
  return city === "Kabul" ? "owner.agencyKabul" : "owner.agencyKandahar";
}
