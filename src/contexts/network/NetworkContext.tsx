import NetInfo from "@react-native-community/netinfo";
import { type ReactNode, useEffect, useState } from "react";

import NetworkBanner from "@/components/share/NetworkBanner";

import { NetworkContext } from "./networkContextValue";

export { useNetwork } from "./networkContextValue";

export function NetworkProvider({ children }: { children: ReactNode }) {
  const [isConnected, setIsConnected] = useState(true);
  const [hasInternet, setHasInternet] = useState(true);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsConnected(state?.isConnected ?? true);
      setHasInternet(state?.isInternetReachable ?? true);
      setDismissed(false);
    });

    return unsubscribe;
  }, []);

  const showBanner = (!isConnected || !hasInternet) && !dismissed;

  return (
    <NetworkContext.Provider
      value={{
        isConnected,
        hasInternet,
        showBanner,
        dismissBanner: () => setDismissed(true),
      }}
    >
      {children}
      {showBanner && <NetworkBanner />}
    </NetworkContext.Provider>
  );
}
