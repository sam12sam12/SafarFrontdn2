import { createContext, useContext } from "react";

export interface NetworkContextValue {
  /** device has a network interface (wifi/cellular) up */
  isConnected: boolean;
  /** that interface can actually reach the internet — the real signal to
   * gate on, since a device can be "connected" to a wifi with no uplink */
  hasInternet: boolean;
  showBanner: boolean;
  dismissBanner: () => void;
}

/** split out of NetworkContext.tsx on purpose — that file also imports
 * NetworkBanner (to render it inline from the provider), and NetworkBanner
 * needs useNetwork, which created a require cycle when both lived in one
 * file. This leaf module has no component imports, so nothing importing
 * it can cycle back. */
export const NetworkContext = createContext<NetworkContextValue | undefined>(
  undefined,
);

export const useNetwork = () => {
  const context = useContext(NetworkContext);
  if (!context) {
    throw new Error("useNetwork must be used within a NetworkProvider");
  }
  return context;
};
