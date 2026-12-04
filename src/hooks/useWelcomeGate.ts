import { useEffect, useState } from "react";

import { hasSeenWelcome, markWelcomeSeen } from "@/lib/onboarding/welcome";

export type WelcomeGateState = "checking" | "welcome" | "returning";

/** The root route is the app's only entry point, so it has to decide between
 * the first-launch service intro and going straight to browsing. Reading the
 * flag is async, hence the explicit "checking" state instead of flashing the
 * intro at a returning user. */
export function useWelcomeGate() {
  const [state, setState] = useState<WelcomeGateState>("checking");

  useEffect(() => {
    let mounted = true;
    hasSeenWelcome().then((seen) => {
      if (mounted) setState(seen ? "returning" : "welcome");
    });
    return () => {
      mounted = false;
    };
  }, []);

  return { state, complete: markWelcomeSeen };
}
