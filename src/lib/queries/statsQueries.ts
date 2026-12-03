import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getData, patchData } from "@/lib/api/client";
import type { DriverStats, OwnerStats, PassengerProfile } from "@/lib/api/types";
import { queryKeys } from "./queryKeys";

export type StatsRange = "week" | "month" | "year";

/** Both dashboards are real aggregates over the database: revenue, seats sold,
 * fill rate, directions and the weekly series come from grouped SQL, not from
 * scaling an authored table. */
export function useOwnerStats(range: StatsRange = "month") {
  return useQuery({
    queryKey: queryKeys.stats.owner(range),
    queryFn: () => getData<OwnerStats>("/stats/owner", { range }),
  });
}

export function useDriverStats(range: StatsRange = "month") {
  return useQuery({
    queryKey: queryKeys.stats.driver(range),
    queryFn: () => getData<DriverStats>("/stats/driver", { range }),
  });
}

export function useProfile() {
  return useQuery({
    queryKey: queryKeys.profile,
    queryFn: () => getData<PassengerProfile>("/users/me"),
  });
}

export type UpdateProfileInput = { name: string; phone: string; email: string };

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateProfileInput) =>
      patchData<PassengerProfile>("/users/me", input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.profile });
      queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
    },
  });
}
