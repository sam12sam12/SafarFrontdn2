import {
  GoogleSignin,
  isErrorWithCode,
  statusCodes,
} from "@react-native-google-signin/google-signin";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Platform } from "react-native";

import { showToast } from "@/components/ui/Toast";
import { authClient } from "@/lib/auth/authClient";

/** Every known way sign-in can fail, translated into something debuggable —
 * `error code 10` alone means nothing to future-you at 2am. `null` means the
 * user cancelled, which is not a failure and must not toast. */
function describeError(error: unknown): string | null {
  if (isErrorWithCode(error)) {
    if (error.code === statusCodes.SIGN_IN_CANCELLED) return null;
    if (error.code === "10") return "DEVELOPER_ERROR — the Android OAuth client/SHA-1 or webClientId is misconfigured in Google Cloud.";
    if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) return "Google Play Services is not available on this device.";
    return `${error.code}: ${error.message}`;
  }
  return error instanceof Error ? error.message : String(error);
}

/** Everything auth a screen needs: the real session, and the Google sign-in
 * action. No form, no phone code — the backend account is created on first
 * Google sign-in. */
export function useAuth() {
  const { t } = useTranslation();
  const { data: session, isPending } = authClient.useSession();
  const [isSigningIn, setIsSigningIn] = useState(false);

  const signIn = async (): Promise<boolean> => {
    setIsSigningIn(true);
    try {
      // The native Google SDK has no web build; the browser goes through
      // better-auth's OAuth redirect instead, which lands back on the app
      // with a session already set.
      if (Platform.OS === "web") {
        await authClient.signIn.social({
          provider: "google",
          callbackURL: `${window.location.origin}/passenger`,
        });
        return true;
      }

      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      // Clear the cached account so Google always shows the full account
      // chooser instead of silently reusing the last-used one.
      await GoogleSignin.signOut();

      const response = await GoogleSignin.signIn();
      if (response.type === "cancelled") return false;

      const idToken = response.data?.idToken;
      if (!idToken) throw new Error(t("auth.missingToken"));

      const { error } = await authClient.signIn.social({
        provider: "google",
        idToken: { token: idToken },
      });
      if (error) throw new Error(error.message || t("auth.signInFailed"));

      return true;
    } catch (error) {
      const detail = describeError(error);
      if (detail === null) return false;
      showToast("error", t("auth.signInFailed"), detail);
      return false;
    } finally {
      setIsSigningIn(false);
    }
  };

  const signOut = async () => {
    await authClient.signOut();
    if (Platform.OS !== "web") {
      await GoogleSignin.signOut().catch(() => undefined);
    }
  };

  return {
    userId: session?.user.id,
    user: session?.user,
    isSignedIn: Boolean(session),
    isPending,
    signIn,
    signOut,
    isSigningIn,
  };
}
