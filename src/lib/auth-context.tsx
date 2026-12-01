import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export type AppRole = "core" | "meeting" | "extended" | "elder" | "elder_candidate" | "cg_coach" | "deacon" | "chair_of_deacons" | "serve_leader_admin" | "calendar_admin";

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  roles: AppRole[];
  loading: boolean;
  signOut: () => Promise<void>;
  hasRole: (role: AppRole) => boolean;
  hasAnyRole: (roles: AppRole[]) => boolean;
  hasStaffAccess: boolean;
  hasElderAccess: boolean;
  isFullElder: boolean;
  isCgCoach: boolean;
  hasDeaconAccess: boolean;
  isChairOfDeacons: boolean;
  isDeaconOnly: boolean;
  hasElderHubAccess: boolean;
  hasServeLeadersHubAccess: boolean;
  isCalendarAdmin: boolean;
}

/** @deprecated Use `hasServeLeadersHubAccess` from useAuth() instead. Kept only to seed the initial owner. */
export const SERVE_LEADERS_HUB_OWNER_ID = "3a7c1973-5fc6-4f2f-a129-31713fd24587";

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const STAFF_ROLES: AppRole[] = ["core", "meeting", "extended"];

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  // Supabase re-announces the session whenever the browser tab regains focus
  // and on every token refresh. Keep the same `user` object while the signed-in
  // person is unchanged, so pages that load data "when the user changes" do not
  // reset themselves on tab return.
  const [user, setUser] = useState<User | null>(null);
  const [roles, setRolesRaw] = useState<AppRole[]>([]);
  const setRoles = (next: AppRole[]) =>
    setRolesRaw((prev) =>
      prev.length === next.length && prev.every((r, i) => r === next[i]) ? prev : next,
    );
  const applySession = (s: Session | null) => {
    setSession(s);
    const nextUser = s?.user ?? null;
    setUser((prev) =>
      prev && nextUser && prev.id === nextUser.id && prev.email === nextUser.email ? prev : nextUser,
    );
  };
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_evt, s) => {
      applySession(s);
      if (s?.user) {
        setTimeout(() => loadRoles(s.user.id), 0);
      } else {
        setRoles([]);
      }
    });
    supabase.auth.getSession().then(({ data }) => {
      applySession(data.session);
      if (data.session?.user) loadRoles(data.session.user.id);
      setLoading(false);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function loadRoles(userId: string) {
    const { data } = await supabase.from("user_roles").select("role").eq("user_id", userId);
    setRoles((data ?? []).map((r) => r.role as AppRole));
  }

  const hasStaffAccess = roles.some((r) => STAFF_ROLES.includes(r));
  const hasElderAccess = roles.includes("elder") || roles.includes("elder_candidate");
  const isFullElder = roles.includes("elder");
  const isCgCoach = roles.includes("cg_coach");
  const hasDeaconAccess = roles.includes("deacon") || roles.includes("chair_of_deacons");
  const isChairOfDeacons = roles.includes("chair_of_deacons");
  const isDeaconOnly = hasDeaconAccess && !hasElderAccess;
  const hasElderHubAccess = hasElderAccess || hasDeaconAccess;

  const value: AuthContextValue = {
    session,
    user,
    hasServeLeadersHubAccess: roles.includes("serve_leader_admin"),
    isCalendarAdmin: roles.includes("core") || roles.includes("calendar_admin"),
    roles,
    loading,
    signOut: async () => {
      await supabase.auth.signOut();
    },
    hasRole: (r) => roles.includes(r),
    hasAnyRole: (rs) => rs.some((r) => roles.includes(r)),
    hasStaffAccess,
    hasElderAccess,
    isFullElder,
    isCgCoach,
    hasDeaconAccess,
    isChairOfDeacons,
    isDeaconOnly,
    hasElderHubAccess,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
