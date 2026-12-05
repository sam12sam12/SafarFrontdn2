import { useFocusEffect, useRouter, useSegments } from "expo-router";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { BackHandler } from "react-native";

import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { useSessionStore } from "@/Stores/useSessionStore";

const HOME = { passenger: "/passenger", driver: "/driver", owner: "/owner" } as const;

/**
 * Guards leaving a form screen with unsaved changes — the header's back
 * button, a Cancel button and Android hardware back all go through the same
 * confirmation instead of silently dropping what was typed. Copied from
 * Bazar56's hook so the flow is identical in both apps.
 */
export function useUnsavedChangesGuard(isDirty: boolean) {
  const { t } = useTranslation();
  const router = useRouter();
  const role = useSessionStore((state) => state.role);
  const segments = useSegments();
  const [confirmVisible, setConfirmVisible] = useState(false);

  // A cold deep link straight into a form has nothing in history:
  // `router.back()` is a silent no-op there, so fall back to the portal root.
  const goBackSafely = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    // Deep link: stay in the portal the form belongs to rather than jumping
    // to whatever portal the store happens to name.
    const portal = segments[0];
    if (portal === "owner" || portal === "driver" || portal === "passenger") {
      router.replace(HOME[portal]);
      return;
    }
    router.replace(HOME[role]);
  }, [router, role, segments]);

  const guardBack = useCallback(() => {
    if (isDirty) setConfirmVisible(true);
    else goBackSafely();
  }, [isDirty, goBackSafely]);

  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
        guardBack();
        return true;
      });
      return () => subscription.remove();
    }, [guardBack]),
  );

  const DiscardGuardModal = (
    <ConfirmationModal
      visible={confirmVisible}
      danger
      title={t("common.discardChangesTitle")}
      description={t("common.discardChangesMessage")}
      confirmLabel={t("common.discard")}
      cancelLabel={t("common.keepEditing")}
      onConfirm={() => {
        setConfirmVisible(false);
        goBackSafely();
      }}
      onCancel={() => setConfirmVisible(false)}
    />
  );

  return { guardBack, DiscardGuardModal };
}
