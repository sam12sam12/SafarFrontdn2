import { Stack } from "expo-router";

import { PASSENGER_FORM_SCREENS, SLIDE_UP_OPTIONS } from "@/utils/constants/appScreens";
import { colors } from "@/utils/theme";

export default function PassengerLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
        contentStyle: { backgroundColor: colors.mainBack },
      }}
    >
      {PASSENGER_FORM_SCREENS.map((name) => (
        <Stack.Screen key={name} name={name} options={SLIDE_UP_OPTIONS} />
      ))}
    </Stack>
  );
}
