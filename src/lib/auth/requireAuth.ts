import { authClient } from "./authClient";
import { redirectToSignIn } from "./redirectToSignIn";

/** Wraps an action behind a sign-in check: `const handleBook = requireAuth(book)`.
 * Browsing is public by design — the app opens on trips — so only a real
 * booking/personal action needs a session. Checks the session imperatively
 * (`authClient.getSession()`), which is what lets this stay a plain function
 * instead of a hook every screen has to call first. */
export function requireAuth<Args extends unknown[]>(
  action: (...args: Args) => void,
  onDenied?: () => void,
) {
  return async (...args: Args) => {
    const { data } = await authClient.getSession();
    if (!data) {
      onDenied?.();
      redirectToSignIn();
      return;
    }
    action(...args);
  };
}
