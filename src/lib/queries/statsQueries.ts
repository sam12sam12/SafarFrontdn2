import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  getDriverStats,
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

export function useProfileQuery() {
  return useQuery({
    queryKey: QUERY_KEYS.profile,
    queryFn: getProfile,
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
