import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  getDriverPayouts,
  settleDriverPayout,
  type SettlePayoutInput,
} from "../api/payoutsApi";
import { QUERY_KEYS } from "./queryKeys";

export function useDriverPayoutsQuery(driverId?: string) {
  return useQuery({
    queryKey: QUERY_KEYS.payouts.driver(driverId ?? "none"),
    queryFn: () => getDriverPayouts(driverId as string),
    enabled: Boolean(driverId),
  });
}

export function useSettlePayoutMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: SettlePayoutInput) => settleDriverPayout(input),
    onSuccess: (_payout, input) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.payouts.driver(input.driverId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.stats.all });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.drivers.detail(input.driverId) });
    },
  });
}
