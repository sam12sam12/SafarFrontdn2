import Constants from "expo-constants";

/** Where the API lives. `EXPO_PUBLIC_API_URL` wins (a real device on another
 * network, a deployed API); otherwise it follows the Expo dev server's host so a
 * phone on the same Wi-Fi reaches the laptop, and falls back to loopback.
 *
 * Kept apart from the axios client on purpose: the auth client needs the URL
 * too, and importing it from `client.ts` created an
 * authClient → client → getBearerToken → authClient require cycle. */
function resolveBaseUrl() {
  const configured = process.env.EXPO_PUBLIC_API_URL;
  if (configured) return configured.replace(/\/+$/, "");

  const host = Constants.expoConfig?.hostUri?.split(":")[0];
  if (host) return `http://${host}:3000`;

  return "http://127.0.0.1:3000";
}

export const API_BASE_URL = resolveBaseUrl();
