import { type QueryKey, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

/** {isRefreshing, onRefresh} wired straight into ThemedRefreshControl —
 * onRefresh invalidates every query key given and tracks the combined
 * invalidation as one spinner. Pass the exact keys this screen renders
 * (e.g. a trip's details + its seat map + the driver card), not a whole
 * domain's `.all` root — that would also refetch unrelated screens' queries
 * if they happen to be active elsewhere.
 *
 * The spinner is bound to the pull gesture itself, not to `isFetching`:
 * background refetches (window focus, reconnect, polling) never make it
 * appear. */
export function useRefreshQueries(queryKeys: QueryKey[]) {
  const queryClient = useQueryClient();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const onRefresh = async () => {
    setIsRefreshing(true);
    try {
      await Promise.all(
        queryKeys.map((queryKey) => queryClient.invalidateQueries({ queryKey })),
      );
    } finally {
      setIsRefreshing(false);
    }
  };

  return { isRefreshing, onRefresh };
}
