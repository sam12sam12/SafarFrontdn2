import Constants from "expo-constants";
import * as Notifications from "expo-notifications";
import { useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import { Platform } from "react-native";

import { useRegisterPushTokenMutation } from "@/lib/queries/notificationPreferencesQueries";
import { useSessionStore } from "@/Stores/useSessionStore";
import { routeNotification } from "./routeNotification";

// Foreground behaviour: a push that arrives while the app is open shows as a
// banner instead of vanishing, because it is often about the screen you are on.
if (Platform.OS !== "web") {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

/**
 * Registers this device for push once the account is known, and routes taps.
 * Web has no Expo push tokens, so the whole thing is native-only; the in-app
 * inbox still works there. Registration failures are silent — a user who
 * declines the permission keeps the inbox.
 */
export function usePushNotifications() {
  const router = useRouter();
  const accountRole = useSessionStore((state) => state.accountRole);
  const registerToken = useRegisterPushTokenMutation();
  const registered = useRef(false);

  useEffect(() => {
    if (Platform.OS === "web" || !accountRole || registered.current) return;

    let cancelled = false;

    const setup = async () => {
      try {
        if (Platform.OS === "android") {
          await Notifications.setNotificationChannelAsync("default", {
            name: "Safar",
            // HIGH (4): the channel must interrupt, since these are trip and
            // booking alerts, not ambient updates.
            importance: 4,
            vibrationPattern: [0, 250, 250, 250],
          });
        }

        const existing = await Notifications.getPermissionsAsync();
        const permission =
          existing.status === "granted" ? existing : await Notifications.requestPermissionsAsync();
        if (permission.status !== "granted") return;

        const projectId =
          Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
        if (!projectId) return;

        const token = await Notifications.getExpoPushTokenAsync({ projectId });
        if (cancelled) return;

        await registerToken.mutateAsync({
          token: token.data,
          platform: Platform.OS === "ios" ? "ios" : "android",
        });
        registered.current = true;
      } catch (error) {
        console.warn("[push] registration skipped:", error);
      }
    };

    void setup();
    return () => {
      cancelled = true;
    };
  }, [accountRole, registerToken]);

  // Taps: the listener covers a running app, the last-response read covers a
  // cold start from the notification itself.
  useEffect(() => {
    if (Platform.OS === "web") return;

    const open = (data: unknown) => {
      if (data && typeof data === "object") {
        routeNotification(router, data as Record<string, unknown>);
      }
    };

    Notifications.getLastNotificationResponseAsync()
      .then((response) => open(response?.notification.request.content.data))
      .catch(() => undefined);

    const subscription = Notifications.addNotificationResponseReceivedListener((response) =>
      open(response.notification.request.content.data),
    );

    return () => subscription.remove();
  }, [router]);
}
