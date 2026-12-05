import { create } from "zustand";

export type AppRole = "passenger" | "driver" | "owner";

/** The role on the signed-in account. `admin` opens the same agency app as
 * `owner`; `null` means no session (the guest demo, which may visit every
 * portal). */
export type AccountRole = AppRole | "admin";

type SessionState = {
  role: AppRole;
  accountRole: AccountRole | null;
  setRole: (role: AppRole) => void;
  setAccountRole: (role: AccountRole | null) => void;
};

/** Which portal the demo is currently showing. A real build would derive
 * this from the signed-in account; here it is an explicit switcher so all
 * three Figma apps are reachable without a backend. */
export const useSessionStore = create<SessionState>((set) => ({
  role: "passenger",
  accountRole: null,
  setRole: (role) => set({ role }),
  setAccountRole: (accountRole) => set({ accountRole }),
}));
