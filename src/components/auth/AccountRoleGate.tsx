import { usePathname, useRouter } from "expo-router";
import { useEffect, useRef } from "react";

import { authClient } from "@/lib/auth/authClient";
import { useProfileQuery } from "@/lib/queries/statsQueries";
import { type AccountRole, useSessionStore } from "@/Stores/useSessionStore";

const HOME: Record<AccountRole, "/passenger" | "/driver" | "/owner"> = {
  passenger: "/passenger",
  driver: "/driver",
  owner: "/owner",
  admin: "/owner",
};

const ALLOWED: Record<AccountRole, string[]> = {
  passenger: ["passenger"],
  driver: ["driver"],
  owner: ["passenger", "driver", "owner"],
  admin: ["passenger", "driver", "owner"],
};

/** The account's role decides which app it lands in. The backend profile is
 * the source of truth; a deep link into another portal is redirected home,
 * except for owners/admins who may visit all three. Guests keep the demo
 * switcher and are never redirected. */
export function AccountRoleGate() {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();
  const profile = useProfileQuery(Boolean(session));
  const setRole = useSessionStore((state) => state.setRole);
  const setAccountRole = useSessionStore((state) => state.setAccountRole);
  const applied = useRef<AccountRole | null>(null);

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      applied.current = null;
      setAccountRole(null);
      return;
    }

    const accountRole = profile.data?.role;
    if (!accountRole) return;

    setAccountRole(accountRole);
    const portal = pathname.split("/")[1] ?? "";
    const allowed = ALLOWED[accountRole];

    // First resolution for this account (sign-in, reload, promotion): put the
    // store and the route in step with the role.
    if (applied.current !== accountRole) {
      applied.current = accountRole;
      setRole(accountRole === "driver" ? "driver" : accountRole === "passenger" ? "passenger" : "owner");
      if (!allowed.includes(portal)) router.replace(HOME[accountRole]);
      return;
    }

    if (!allowed.includes(portal)) router.replace(HOME[accountRole]);
  }, [isPending, session, profile.data?.role, pathname, router, setRole, setAccountRole]);

  return null;
}
