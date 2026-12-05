import type { ComponentProps } from "react";
import { Stack } from "expo-router";

type StackScreenOptions = ComponentProps<typeof Stack.Screen>["options"];

/** Fast full-screen slide-up for creation/action flows (forms): no
 * `presentation: "modal"`, since native-stack hardcodes ~500ms for the true
 * modal presentation and ignores `animationDuration` entirely when it is set —
 * this trades the native peek-behind/rounded-corner sheet chrome for a snappy,
 * fully controllable transition. `animationDuration` is iOS-only; Android uses
 * the platform's own already-brisk default. */
export const SLIDE_UP_OPTIONS: StackScreenOptions = {
  animation: "slide_from_bottom",
  animationDuration: 100,
};

/** Screens reached only through a programmatic redirect (initial routing,
 * sign-out, session expiry) — never a user-initiated push — so they should feel
 * instant rather than like a drill-down. */
export const NONE_OPTIONS: StackScreenOptions = { animation: "none" };

/** Form screens per stack, named relative to their own `_layout.tsx`. Each
 * layout registers these with `SLIDE_UP_OPTIONS` so every form opens the same
 * way from anywhere in the app. */
export const OWNER_FORM_SCREENS = [
  "admins",
  "add-driver",
  "driver/edit/[id]",
  "trip/edit/[id]",
  "schedule",
];

export const DRIVER_FORM_SCREENS = ["edit-profile"];

export const PASSENGER_FORM_SCREENS = ["profile-edit", "rate/[id]"];
