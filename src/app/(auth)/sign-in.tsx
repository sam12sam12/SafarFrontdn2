import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { SignInBenefits } from "@/components/screensSections/SignInSections/SignInBenefits";
import { SignInHero } from "@/components/screensSections/SignInSections/SignInHero";
import { GoogleSignInButton } from "@/components/ui/GoogleSignInButton";
import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import { Screen } from "@/components/ui/Screen";
import { colors } from "@/utils/theme";

/** Pushed from a gated action (`requireAuth`) or the global 401 interceptor.
 * Back returns the user to whatever they were doing; if this somehow became
 * the first screen, it falls back to the passenger home instead of trapping
 * a guest with no way out. Google is the only way in — no form, no phone
 * code, matching the bazar56 flow. */
function handleBack() {
  if (router.canGoBack()) router.back();
  else router.dismissTo("/passenger");
}

export default function SignInScreen() {
  const { t } = useTranslation();

  return (
    <Screen contentClassName="px-5 pb-8">
      <View className="flex-row items-center justify-between pt-2">
        <Text className="text-xs font-bold uppercase tracking-[1.2px] text-muted">
          {t("onboarding.title3")}
        </Text>
        <Ripple
          onPress={handleBack}
          accessibilityLabel={t("common.close")}
          className="w-9 h-9 rounded-full bg-card border border-border items-center justify-center"
        >
          <Icon name="close" size={18} color={colors.text} />
        </Ripple>
      </View>

      <SignInHero />

      <Text className="text-3xl font-bold text-text leading-8 mt-6">
        {t("auth.signInTitle")}
      </Text>
      <Text className="text-base-lg text-secText leading-5 mt-2">{t("auth.subtitle")}</Text>

      <SignInBenefits />

      <GoogleSignInButton className="mt-6" onSignedIn={handleBack} />

      <View className="flex-row items-center justify-center gap-1.5 mt-3 px-2">
        <Icon name="lock-outline" size={11} color={colors.muted} />
        <Text className="text-2xs text-secText text-center">{t("auth.secureNote")}</Text>
      </View>

      <Text className="text-2xs text-muted text-center leading-4 mt-4 px-3">
        {t("auth.termsNotice")}
      </Text>

      <Ripple
        onPress={handleBack}
        accessibilityLabel={t("auth.browseAsGuest")}
        className="mt-3 items-center py-2.5"
      >
        <Text className="text-base-lg font-semibold text-primary">
          {t("auth.browseAsGuest")}
        </Text>
      </Ripple>
    </Screen>
  );
}
