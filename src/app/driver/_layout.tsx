import { Stack } from "expo-router";

import { DRIVER_FORM_SCREENS, SLIDE_UP_OPTIONS } from "@/utils/constants/appScreens";
import { colors } from "@/utils/theme";

export default function DriverLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
        contentStyle: { backgroundColor: colors.mainBack },
      }}
    >
      {DRIVER_FORM_SCREENS.map((name) => (
        <Stack.Screen key={name} name={name} options={SLIDE_UP_OPTIONS} />
      ))}
    </Stack>
  );
}
