import { useRouter } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { showToast } from "@/components/ui/Toast";
import { useAuth } from "@/hooks/useAuth";
import { useSavedPassengersQuery } from "@/lib/queries/passengersQueries";
import { useDeleteAccountMutation, useProfileQuery } from "@/lib/queries/statsQueries";
import { useLanguageStore } from "@/Stores/useLanguageStore";
import { useSessionStore } from "@/Stores/useSessionStore";
import { useThemeStore } from "@/Stores/useThemeStore";

export function usePassengerProfile() {
  const router = useRouter();
  const { t } = useTranslation();
  const profileQuery = useProfileQuery();
  const passengersQuery = useSavedPassengersQuery();
  const setRole = useSessionStore((state) => state.setRole);
  const accountRole = useSessionStore((state) => state.accountRole);
  const { signOut, signIn, isSignedIn, user } = useAuth();

  const theme = useThemeStore((state) => state.theme);
  const language = useLanguageStore((state) => state.language);
  const [themePicker, setThemePicker] = useState(false);
  const [languagePicker, setLanguagePicker] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const deleteMutation = useDeleteAccountMutation();

  // Who the identity card shows. A real session wins; without one the visitor
  // is a guest, never the seeded demo account the API falls back to.
  const guestName = t("profile.guest");
  const identity = isSignedIn
    ? {
        // The profile API is the source of truth, but identity is required
        // data: if it is slow or down, the signed-in session's own name and
        // address keep the card filled instead of rendering a blank account.
        name: profileQuery.data?.name ?? user?.name ?? "",
        // The account's sign-in address reads better than the phone here, and
        // it is what the owner uses to reach them. Phone stays as the fallback
        // for a profile that has no email on file.
        subtitle:
          profileQuery.data?.email ||
          profileQuery.data?.phone ||
          user?.email ||
          "",
        initials:
          profileQuery.data?.initials ??
          (user?.name ? Array.from(user.name)[0] : "") ?? "",
        avatarUrl: profileQuery.data?.avatarUrl,
      }
    : {
        name: guestName,
        subtitle: t("profile.guestSub"),
        initials: Array.from(guestName)[0] ?? "G",
        avatarUrl: undefined,
      };

  const themeLabel = theme === "light" ? t("profile.themeLight") : t("profile.themeDark");
  const languageLabel = language === "en" ? "English" : language === "ps" ? "پښتو" : "دری";
  // Online payment is not live yet, so the only real method is cash at
  // boarding. An old HesabPay preference must not imply a working gateway.
  const paymentLabel = t("paymentMethods.cashShort");

  const goDriver = () => {
    setRole("driver");
    router.replace("/driver");
  };

  const goOwner = () => {
    setRole("owner");
    router.replace("/owner");
  };

  // Ends the session for real: server session, Google account, and the cached
  // data of the account that just left. Only then is it safe to navigate.
  const logout = async () => {
    await signOut();
    showToast("success", t("profile.logoutDone"), t("profile.logoutDoneSub"));
    router.replace("/");
  };

  const deleteAccount = () => {
    deleteMutation.mutate(undefined, {
      onSuccess: async () => {
        try {
          await signOut();
        } catch {
          // The server session is already gone; local sign-out is enough.
        }
        setDeleteOpen(false);
        showToast("success", t("profile.deleteDone"), t("profile.deleteDoneSub"));
        router.replace("/");
      },
      onError: () =>
        showToast("error", t("profile.deleteFailed"), t("profile.deleteFailedSub")),
    });
  };

  return {
    t,
    router,
    profile: profileQuery.data,
    identity,
    isSignedIn,
    /** Owners/admins may visit every portal; a passenger or driver only sees
     * their own app. Guests keep the demo switcher. */
    canSwitchPortals:
      accountRole === null || accountRole === "owner" || accountRole === "admin",
    signIn,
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
    deleteOpen,
    setDeleteOpen,
    deleteAccount,
    isDeleting: deleteMutation.isPending,
  };
}

export type PassengerProfileScreen = ReturnType<typeof usePassengerProfile>;
