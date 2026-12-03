import { expoClient } from "@better-auth/expo/client";
import { createAuthClient } from "better-auth/react";

import { API_BASE_URL } from "@/lib/api/baseUrl";
import { authStorage } from "./storage";

/** One auth client for the whole app — same shape as bazar56's. Sign-in is
 * Google only (no password, no phone code), and the backend keeps the
 * account; this client just stores and replays the session. */
export const authClient = createAuthClient({
  baseURL: `${API_BASE_URL}/api/auth`,
  plugins: [
    expoClient({
      scheme: "expresshighway",
      storagePrefix: "expresshighway",
      storage: authStorage,
    }),
  ],
});
