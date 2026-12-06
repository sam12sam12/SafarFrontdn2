import { Stack } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PASSENGER_FORM_SCREENS, SLIDE_UP_OPTIONS } from "@/utils/constants/appScreens";
import { colors } from "@/utils/theme";

export default function PassengerLayout() {
  const insets = useSafeAreaInsets();
  const background = { backgroundColor: colors.mainBack };

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
        // The root shell handles the status bar; every full screen in this
        // stack keeps its content above the home indicator.
        contentStyle: { ...background, paddingBottom: insets.bottom },
      }}
    >
      {/* The system tab bar carries its own bottom inset, so the tab group
       * must not be padded twice. */}
      <Stack.Screen name="(tabs)" options={{ contentStyle: background }} />
      {PASSENGER_FORM_SCREENS.map((name) => (
        <Stack.Screen key={name} name={name} options={SLIDE_UP_OPTIONS} />
      ))}
    </Stack>
  );
}
