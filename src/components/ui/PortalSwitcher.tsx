import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { queryClient } from "@/lib/queries/queryClient";
import { useSessionStore, type AppRole } from "@/Stores/useSessionStore";
import { cn } from "@/utils/cn";

import { Segmented } from "./Segmented";

const ROUTES: Record<AppRole, "/passenger" | "/driver" | "/owner"> = {
  passenger: "/passenger",
  driver: "/driver",
  owner: "/owner",
};

/** Testing aid: hop between the three portals from the owner dashboard and the
 * driver portal. The role rides on the `x-safar-role` request header, so a
 * switch also drops every cached response — otherwise the next portal paints
 * the previous account's data before its own request lands. */
export function PortalSwitcher({ className }: { className?: string }) {
  const { t } = useTranslation();
  const router = useRouter();
  const role = useSessionStore((state) => state.role);
  const setRole = useSessionStore((state) => state.setRole);

  const go = (next: AppRole) => {
    if (next === role) return;
    setRole(next);
    queryClient.clear();
    router.replace(ROUTES[next]);
  };

  return (
    <View className={cn("px-4 pt-2", className)}>
      <Segmented<AppRole>
        value={role}
        onChange={go}
        compact
        options={[
          { value: "passenger", label: t("profile.portalPassenger") },
          { value: "owner", label: t("profile.portalAgency") },
          { value: "driver", label: t("profile.portalDriver") },
        ]}
      />
    </View>
  );
}
