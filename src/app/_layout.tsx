import { GoogleSignin } from "@react-native-google-signin/google-signin";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { I18nManager, Platform, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { LayoutDirection, useCSSVariable } from "uniwind";

import { AccountRoleGate } from "@/components/auth/AccountRoleGate";
import { AppErrorBoundary } from "@/components/system/AppErrorBoundary";
import { GlobalLoadingModal } from "@/components/ui/GlobalLoadingModal";
import { NetworkProvider } from "@/contexts/network/NetworkContext";
import { Toast } from "@/components/ui/Toast";
import { queryClient } from "@/lib/queries/queryClient";
import { usePushNotifications } from "@/lib/push/usePushNotifications";
import { useLanguageStore } from "@/Stores/useLanguageStore";
import { useThemeStore } from "@/Stores/useThemeStore";

import "../global.css";
import "../utils/i18n";

// Google is the only identity provider (see useAuth). Configure once for the
// app's lifetime; the web build goes through the OAuth redirect instead and
// never calls this SDK.
if (Platform.OS !== "web") {
  GoogleSignin.configure({
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID,
  });
}

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      {/* Dev-only cache inspector; the production web export must not ship it. */}
      {__DEV__ && Platform.OS === "web" ? (
        <ReactQueryDevtools initialIsOpen={false} />
      ) : null}
      <GestureHandlerRootView style={{ flex: 1 }}>
        <KeyboardProvider>
          <SafeAreaProvider>
            <NetworkProvider>
              <AppErrorBoundary>
                <AppShell />
              </AppErrorBoundary>
            </NetworkProvider>
          </SafeAreaProvider>
        </KeyboardProvider>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}

function AppShell() {
  const theme = useThemeStore((state) => state.theme);
  const language = useLanguageStore((state) => state.language);
  // Native direction is driven by I18nManager (set + reloaded on language
  // change); web has no native RTL so it falls back to the language value.
  const isRTL =
    Platform.OS === "web"
      ? language === "ps" || language === "fa"
      : I18nManager.isRTL;
  const [background] = useCSSVariable(["--color-mainBack"]) as string[];
  // The layout owns the system bars, like the Bazar app: the shell takes the
  // status-bar height once at the top, and each stack's content takes the
  // bottom inset. Screens and their headers therefore never need their own
  // safe-area padding.
  const insets = useSafeAreaInsets();

  // Native push registration + tap routing live at the root: they must survive
  // every screen change and work from a cold start on the notification itself.
  usePushNotifications();

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.dir = isRTL ? "rtl" : "ltr";
      document.documentElement.lang = language;
    }
  }, [isRTL, language]);

  return (
    <LayoutDirection rtl={isRTL}>
      <StatusBar style={theme === "dark" ? "light" : "dark"} />
      <View className="flex-1 bg-card" style={{ paddingTop: insets.top }}>
        <Stack
          screenOptions={{
            headerShown: false,
            animation: "slide_from_right",
            animationDuration: 180,
            contentStyle: {
              backgroundColor: background || "#F5F8FD",
              paddingBottom: insets.bottom,
            },
          }}
        >
          {/* Each role is its own stack and applies the bottom inset itself;
           * the tab groups inside them skip it, because the system tab bar
           * already sits above the home indicator. */}
          {["passenger", "owner", "driver"].map((name) => (
            <Stack.Screen
              key={name}
              name={name}
              options={{
                contentStyle: { backgroundColor: background || "#F5F8FD" },
              }}
            />
          ))}
        </Stack>
        <AccountRoleGate />
        <Toast />
        <GlobalLoadingModal />
      </View>
    </LayoutDirection>
  );
}
