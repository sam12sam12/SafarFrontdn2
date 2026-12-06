import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  deleteAccount,
  	getDriverStats,
	getDriverStatsForOwner,
	getOwnerStats,
  getProfile,
  updateProfile,
  type StatsRange,
  type UpdateProfileInput,
} from "../api/statsApi";
import { QUERY_KEYS } from "./queryKeys";

export type { StatsRange, UpdateProfileInput };

export function useOwnerStatsQuery(range: StatsRange = "month") {
  return useQuery({
    queryKey: QUERY_KEYS.stats.owner(range),
    queryFn: () => getOwnerStats(range),
  });
}

export function useDriverStatsQuery(range: StatsRange = "month") {
  return useQuery({
    queryKey: QUERY_KEYS.stats.driver(range),
    queryFn: () => getDriverStats(range),
  });
}

export function useOwnerDriverStatsQuery(driverId?: string, range: StatsRange = "month") {
  return useQuery({
    queryKey: QUERY_KEYS.stats.driver(range, driverId ?? "none"),
    queryFn: () => getDriverStatsForOwner(driverId as string, range),
    enabled: Boolean(driverId),
    gcTime: 30 * 60_000,
  });
}

export function useProfileQuery(enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.profile,
    queryFn: getProfile,
    enabled,
    // Identity and own-details are required data: never let the cache drop
    // them between screens, or a failed refetch can render an empty account.
    gcTime: 60 * 60_000,
  });
}

export function useDeleteAccountMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteAccount,
    onSuccess: () => {
      // Nothing from the deleted account may survive in memory.
      queryClient.clear();
    },
  });
}

export function useUpdateProfileMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateProfileInput) => updateProfile(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.profile });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.bookings.all });
    },
  });
}
