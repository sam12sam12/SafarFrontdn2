import { router } from "expo-router";

import { showToast } from "@/components/ui/Toast";
import i18n from "@/utils/i18n";

/** The one place every gated action sends an unauthenticated user: a short
 * explanation, then a *pushed* screen (never a replace) so the sign-in
 * screen's own "back" returns the user to whatever they were doing. Plain
 * `i18n.t` because this is also called from `requireAuth`, not a component. */
export function redirectToSignIn() {
  showToast(
    "info",
    i18n.t("auth.signInRequiredTitle"),
    i18n.t("auth.signInRequiredDescription"),
  );
  router.push("/(auth)/sign-in");
}
