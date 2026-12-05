import { Image } from "expo-image";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";

import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/utils/cn";

import { Ripple } from "./Ripple";

type Props = {
  /** Runs only after a session actually exists — a cancelled picker is not a
   * success, so callers never navigate on it. */
  onSignedIn?: () => void;
  className?: string;
};

/** The app's one Google sign-in control — the card-height white button with
 * the Google mark from the sign-in screen. Every place that offers signing in
 * renders this, so the action looks and behaves the same everywhere. */
export function GoogleSignInButton({ onSignedIn, className }: Props) {
  const { t } = useTranslation();
  const { signIn, isSigningIn } = useAuth();

  const handlePress = async () => {
    const success = await signIn();
    if (success) onSignedIn?.();
  };

  return (
    <Ripple
      onPress={handlePress}
      disabled={isSigningIn}
      accessibilityLabel={t("auth.continueWithGoogle")}
      accessibilityState={{ disabled: isSigningIn }}
      className={cn(
        "h-14 rounded-xl bg-card border border-border shadow-card shadow-shadowColor flex-row items-center justify-center gap-3",
        className,
      )}
    >
      <Image
        source={require("@/assets/images/google.png")}
        style={{ width: 20, height: 20 }}
        contentFit="contain"
      />
      <Text className="text-md font-bold text-text">
        {isSigningIn ? t("auth.signingIn") : t("auth.continueWithGoogle")}
      </Text>
    </Ripple>
  );
}
