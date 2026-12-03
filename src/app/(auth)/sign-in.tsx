import { Image } from "expo-image";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import { Screen } from "@/components/ui/Screen";
import { useAuth } from "@/hooks/useAuth";
import { colors } from "@/utils/theme";

/** Pushed from a gated action (`requireAuth`) or the global 401 interceptor.
 * Back returns the user to whatever they were doing; if this somehow became
 * the first screen, it falls back to the passenger home instead of trapping
 * a guest with no way out. Google is the only way in — no form, no phone
 * code, matching the bazar56 flow. */
function handleBack() {
  if (router.canGoBack()) router.back();
  else router.replace("/passenger");
}

export default function SignInScreen() {
  const { t } = useTranslation();
  const { signIn, isSigningIn } = useAuth();

  const handleGoogleSignIn = async () => {
    const success = await signIn();
    if (success) handleBack();
  };

  return (
    <Screen contentClassName="px-6 pb-8">
      <View className="items-end pt-2">
        <Ripple
          onPress={handleBack}
          accessibilityLabel={t("common.back")}
          className="w-10 h-10 rounded-full bg-card border border-border items-center justify-center"
        >
          <Icon name="close" size={20} color={colors.text} />
        </Ripple>
      </View>

      <View className="items-center mt-10">
        <View className="w-20 h-20 rounded-3xl bg-primarySoft items-center justify-center">
          <Icon name="route" size={38} color={colors.primary} />
        </View>
        <Text className="text-3xl font-bold text-text text-center mt-6 leading-9">
          {t("auth.welcomeLine1")}
          {"\n"}
          <Text className="text-primary">{t("auth.welcomeLine2")}</Text>
        </Text>
        <Text className="text-base-lg text-secText text-center leading-6 mt-3 px-2">
          {t("auth.subtitle")}
        </Text>
      </View>

      <View className="mt-10">
        <Ripple
          onPress={handleGoogleSignIn}
          disabled={isSigningIn}
          accessibilityLabel={t("auth.continueWithGoogle")}
          accessibilityState={{ disabled: isSigningIn }}
          className="flex-row items-center justify-center gap-3 h-12 rounded-base bg-card border border-border shadow-sm shadow-shadowColor"
        >
          <Image
            source={require("@/assets/images/google.png")}
            style={{ width: 20, height: 20 }}
            contentFit="contain"
          />
          <Text className="text-base-lg font-bold text-text">
            {isSigningIn ? t("auth.signingIn") : t("auth.continueWithGoogle")}
          </Text>
        </Ripple>

        <Text className="text-xs text-secText text-center leading-5 mt-4 px-4">
          {t("auth.termsNotice")}
        </Text>
      </View>

      <Ripple
        onPress={handleBack}
        accessibilityLabel={t("auth.browseAsGuest")}
        className="mt-6 items-center py-2"
      >
        <Text className="text-base-lg font-semibold text-primary">
          {t("auth.browseAsGuest")}
        </Text>
      </Ripple>
    </Screen>
  );
}
