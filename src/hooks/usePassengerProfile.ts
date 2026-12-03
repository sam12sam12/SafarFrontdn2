import { useRouter } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { showToast } from "@/components/ui/Toast";
import {
  useDefaultPaymentMethodQuery,
  useSavedPassengersQuery,
} from "@/lib/queries/passengersQueries";
import { useProfileQuery } from "@/lib/queries/statsQueries";
import { useLanguageStore } from "@/Stores/useLanguageStore";
import { useSessionStore } from "@/Stores/useSessionStore";
import { useThemeStore } from "@/Stores/useThemeStore";

export function usePassengerProfile() {
  const router = useRouter();
  const { t } = useTranslation();
  const profileQuery = useProfileQuery();
  const passengersQuery = useSavedPassengersQuery();
  const { data: defaultPayment } = useDefaultPaymentMethodQuery();
  const setRole = useSessionStore((state) => state.setRole);

  const theme = useThemeStore((state) => state.theme);
  const language = useLanguageStore((state) => state.language);
  const [themePicker, setThemePicker] = useState(false);
  const [languagePicker, setLanguagePicker] = useState(false);

  const themeLabel = theme === "light" ? t("profile.themeLight") : t("profile.themeDark");
  const languageLabel = language === "en" ? "English" : language === "ps" ? "پښتو" : "دری";
  const paymentLabel =
    defaultPayment === "cash" ? t("paymentMethods.cash") : t("paymentMethods.hesabpay");

  const goDriver = () => {
    setRole("driver");
    router.replace("/driver");
  };

  const goOwner = () => {
    setRole("owner");
    router.replace("/owner");
  };

  const logout = () => {
    showToast("success", t("profile.logoutDone"), t("profile.logoutDoneSub"));
    setRole("passenger");
    router.replace("/");
  };

  return {
    t,
    router,
    profile: profileQuery.data,
    isLoading: profileQuery.isLoading,
    profileQuery,
    passengersCount: passengersQuery.data?.length ?? profileQuery.data?.savedPassengers ?? 0,
    paymentLabel,
    themeLabel,
    languageLabel,
    themePicker,
    setThemePicker,
    languagePicker,
    setLanguagePicker,
    goDriver,
    goOwner,
    logout,
  };
}

export type PassengerProfileScreen = ReturnType<typeof usePassengerProfile>;
