import { usePathname, useRouter } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Modal, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { queryClient } from "@/lib/queries/queryClient";
import { useSessionStore, type AppRole } from "@/Stores/useSessionStore";
import { cn } from "@/utils/cn";
import { colors } from "@/utils/theme";

import { Icon, type IconName } from "./Icon";
import { Ripple } from "./Ripple";

const ROUTES: Record<AppRole, "/passenger" | "/driver" | "/owner"> = {
  passenger: "/passenger",
  driver: "/driver",
  owner: "/owner",
};

const ROLES: { value: AppRole; labelKey: string; icon: IconName }[] = [
  { value: "passenger", labelKey: "profile.portalPassenger", icon: "person" },
  { value: "owner", labelKey: "profile.portalAgency", icon: "business" },
  { value: "driver", labelKey: "profile.portalDriver", icon: "directions-car" },
];

type Props = {
  /** `subtle` sits under a header title as small uppercase text, `chip` is a
   * bordered pill for a header's action row. */
  variant?: "subtle" | "chip";
  className?: string;
};

/** The signed-in account's portal, as a header menu: the trigger names the
 * current role, the dropdown switches it. The role rides on the `x-safar-role`
 * request header, so a switch also drops every cached response — otherwise the
 * next portal paints the previous account's data before its own request lands. */
export function RoleMenu({ variant = "chip", className }: Props) {
  const { t } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const role = useSessionStore((state) => state.role);
  const accountRole = useSessionStore((state) => state.accountRole);
  const setRole = useSessionStore((state) => state.setRole);

  // Signed-in passengers and drivers get no switcher at all; owners and
  // admins get all three portals; the guest demo keeps the full menu.
  const canSwitch =
    accountRole === null || accountRole === "owner" || accountRole === "admin";

  // A deep link or reload can land in a portal before the stored role catches
  // up; name the portal the path is actually in.
  const routeRole = pathname.startsWith("/driver")
    ? "driver"
    : pathname.startsWith("/owner")
      ? "owner"
      : pathname.startsWith("/passenger")
        ? "passenger"
        : role;
  const current = ROLES.find((entry) => entry.value === routeRole) ?? ROLES[0];

  const go = (next: AppRole) => {
    setOpen(false);
    if (next === role) return;
    setRole(next);
    queryClient.clear();
    router.replace(ROUTES[next]);
  };

  if (!canSwitch) return null;

  return (
    <View className={cn(variant === "chip" && "relative", className)}>
      <Ripple
        onPress={() => setOpen(true)}
        accessibilityLabel={t(current.labelKey)}
        className={cn(
          "flex-row items-center",
          variant === "chip"
            ? "gap-1.5 rounded-full border border-border bg-elevated px-2.5 py-1.5"
            : "gap-1 self-start",
        )}
      >
        {variant === "chip" ? <Icon name={current.icon} size={13} color={colors.secText} /> : null}
        <Text
          className={cn(
            "font-bold uppercase text-primary",
            variant === "chip" ? "text-2xs tracking-[0.6px]" : "text-2xs tracking-[1px]",
          )}
        >
          {t(current.labelKey)}
        </Text>
        <Icon name="expand-more" size={variant === "chip" ? 15 : 13} color={colors.secText} />
      </Ripple>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable
          accessibilityLabel={t("common.close")}
          onPress={() => setOpen(false)}
          className="flex-1 bg-overlay"
        >
          <View
            className="absolute right-4 w-56 rounded-lg border border-border bg-card p-1.5 shadow-raised shadow-shadowStrong"
            style={{ top: insets.top + 52 }}
          >
            {ROLES.map((entry) => {
              const active = entry.value === role;
              return (
                <Ripple
                  key={entry.value}
                  onPress={() => go(entry.value)}
                  accessibilityLabel={t(entry.labelKey)}
                  accessibilityState={{ selected: active }}
                  className={cn(
                    "flex-row items-center gap-2.5 rounded-base px-2.5 py-2.5",
                    active && "bg-primarySoft",
                  )}
                >
                  <Icon
                    name={entry.icon}
                    size={17}
                    color={active ? colors.primary : colors.secText}
                  />
                  <Text
                    className={cn(
                      "flex-1 text-base-lg font-semibold",
                      active ? "text-primary" : "text-text",
                    )}
                  >
                    {t(entry.labelKey)}
                  </Text>
                  {active ? <Icon name="check" size={16} color={colors.primary} /> : null}
                </Ripple>
              );
            })}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}
