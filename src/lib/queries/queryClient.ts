import NetInfo from "@react-native-community/netinfo";
import { MutationCache, onlineManager, QueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";

import { showToast } from "@/components/ui/Toast";
import i18n from "@/utils/i18n";

// The single source of truth TanStack Query itself checks before firing any
// query/mutation (`networkMode: "online"`, the default for both) — wiring it
// to NetInfo's actual-reachability signal (not just "has a radio up") means
// every query in the app pauses instead of erroring while offline, and
// auto-resumes/refetches the moment connectivity is back, with zero
// per-query code. Same `isConnected && isInternetReachable` signal
// NetworkContext uses for its own banner, just a separate NetInfo
// subscription — this file can't import that React context without risking
// a cycle, and onlineManager is the react-query-idiomatic place for this.
onlineManager.setEventListener((setOnline) => {
  return NetInfo.addEventListener((state) => {
    setOnline(!!state.isConnected && (state.isInternetReachable ?? true));
  });
});

/** True when a mutation failed because of connectivity rather than a real
 * server/validation error — either we already know we're offline, or the
 * request itself never got a response (axios network error/timeout), which
 * is what actually happens for "connected to wifi but no real internet"
 * since that case can still take until the timeout to surface. */
function isConnectivityError(error: unknown) {
  if (!onlineManager.isOnline()) return true;
  return isAxiosError(error) && !error.response;
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      retry: 3,
    },
    mutations: {
      // Queries are left on the default "online" mode so they quietly pause
      // while offline (see onlineManager above). Mutations opt out of that
      // — a tapped submit button should fail fast with a toast, not sit
      // silently queued until connectivity returns and then fire on its own.
      networkMode: "always",
    },
  },
  mutationCache: new MutationCache({
    onError: (error) => {
      if (!isConnectivityError(error)) return;
      showToast(
        "error",
        i18n.t("network.offlineTitle"),
        i18n.t("network.offlineMessage"),
      );
    },
  }),
});
