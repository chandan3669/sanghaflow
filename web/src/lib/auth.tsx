"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

const SESSION_STORAGE_KEY = "sanghaflow_portal_session_v1";

export type UserRole = "shg_leader" | "vendor" | "transporter" | "clf_admin";
export type EnterpriseCategory =
  | "mango_pickle"
  | "ragi_millet"
  | "badi_spices"
  | "handloom_crafts";

export interface UserProfile {
  role: UserRole;
  enterprise_category: EnterpriseCategory;
  member_count: number;
  shg_name: string;
  district: string;
  email: string;
  subtitle: string;
}

export interface PortalAccount {
  role: UserRole;
  email: string;
  password: string;
  route: string;
  profile: UserProfile;
}

export const PORTAL_ACCOUNTS: Record<UserRole, PortalAccount> = {
  shg_leader: {
    role: "shg_leader",
    email: "shg@sanghaflow.in",
    password: "1234",
    route: "/dashboard",
    profile: {
      role: "shg_leader",
      enterprise_category: "mango_pickle",
      member_count: 14,
      shg_name: "Maa Tarini SHG",
      district: "Khordha",
      email: "shg@sanghaflow.in",
      subtitle: "Maa Tarini SHG • Khordha",
    },
  },
  vendor: {
    role: "vendor",
    email: "vendor@sanghaflow.in",
    password: "1234",
    route: "/vendor",
    profile: {
      role: "vendor",
      enterprise_category: "mango_pickle",
      member_count: 1,
      shg_name: "Utkal Fresh Mart",
      district: "Khordha",
      email: "vendor@sanghaflow.in",
      subtitle: "Utkal Fresh Mart • Bhubaneswar",
    },
  },
  transporter: {
    role: "transporter",
    email: "transport@sanghaflow.in",
    password: "1234",
    route: "/transport",
    profile: {
      role: "transporter",
      enterprise_category: "mango_pickle",
      member_count: 1,
      shg_name: "Odisha Rural Logistics",
      district: "Khordha",
      email: "transport@sanghaflow.in",
      subtitle: "Tata Ace OD-02-AB-4521",
    },
  },
  clf_admin: {
    role: "clf_admin",
    email: "admin@sanghaflow.in",
    password: "1234",
    route: "/admin",
    profile: {
      role: "clf_admin",
      enterprise_category: "mango_pickle",
      member_count: 48,
      shg_name: "SanghaFlow Central Admin",
      district: "Khordha",
      email: "admin@sanghaflow.in",
      subtitle: "Odisha Mission Shakti CLF",
    },
  },
};

export function getPortalRoute(role: UserRole): string {
  return PORTAL_ACCOUNTS[role].route;
}

export interface AuthContextValue {
  user: { id: string; email: string } | null;
  isDemoMode: boolean;
  loading: boolean;
  isAuthenticated: boolean;
  userScopeId: string;
  role: UserRole;
  profile: UserProfile;
  displayName: string;
  displaySubtitle: string;
  loginAsPortal: (role: UserRole) => void;
  loginWithCredentials: (
    email: string,
    password: string
  ) => { ok: boolean; role?: UserRole; route?: string; error?: string };
  enterDemoMode: (demoRole?: UserRole) => void;
  exitDemoMode: () => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function isValidRole(value: unknown): value is UserRole {
  return (
    value === "shg_leader" ||
    value === "vendor" ||
    value === "transporter" ||
    value === "clf_admin"
  );
}

const AUTH_SYNC_EVENT = "sanghaflow-auth-sync";

function subscribeAuthStore(callback: () => void) {
  if (typeof window === "undefined") return () => undefined;
  window.addEventListener("storage", callback);
  window.addEventListener(AUTH_SYNC_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(AUTH_SYNC_EVENT, callback);
  };
}

function getAuthSnapshot(): UserRole | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { role?: unknown };
    return isValidRole(parsed.role) ? parsed.role : null;
  } catch {
    return null;
  }
}

function getServerAuthSnapshot(): UserRole | null {
  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const activeRole = useSyncExternalStore(
    subscribeAuthStore,
    getAuthSnapshot,
    getServerAuthSnapshot
  );
  const loading = false;

  const loginAsPortal = useCallback((selectedRole: UserRole) => {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(
          SESSION_STORAGE_KEY,
          JSON.stringify({ role: selectedRole, loggedInAt: Date.now() })
        );
        window.dispatchEvent(new CustomEvent(AUTH_SYNC_EVENT));
      } catch {
        // ignore storage quota errors
      }
    }
  }, []);

  const loginWithCredentials = useCallback(
    (email: string, password: string) => {
      const normalizedEmail = email.trim().toLowerCase();
      const normalizedPassword = password.trim();
      const matched = Object.values(PORTAL_ACCOUNTS).find(
        (acc) =>
          acc.email.toLowerCase() === normalizedEmail &&
          acc.password === normalizedPassword
      );
      if (!matched) {
        return {
          ok: false,
          error:
            "Invalid credentials. Try shg@sanghaflow.in, vendor@sanghaflow.in, transport@sanghaflow.in, or admin@sanghaflow.in with password 1234.",
        };
      }
      loginAsPortal(matched.role);
      return {
        ok: true,
        role: matched.role,
        route: matched.route,
      };
    },
    [loginAsPortal]
  );

  const signOut = useCallback(async () => {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(SESSION_STORAGE_KEY);
        window.dispatchEvent(new CustomEvent(AUTH_SYNC_EVENT));
      } catch {
        // ignore
      }
    }
  }, []);

  const value = useMemo<AuthContextValue>(() => {
    const resolvedRole: UserRole = activeRole ?? "shg_leader";
    const account = PORTAL_ACCOUNTS[resolvedRole];
    const isAuthenticated = activeRole !== null;

    return {
      user: isAuthenticated
        ? { id: `portal_${resolvedRole}`, email: account.email }
        : null,
      isDemoMode: isAuthenticated,
      loading,
      isAuthenticated,
      userScopeId: isAuthenticated ? `portal_${resolvedRole}` : "guest",
      role: resolvedRole,
      profile: account.profile,
      displayName: isAuthenticated ? account.profile.shg_name : "Guest",
      displaySubtitle: isAuthenticated ? account.profile.subtitle : "",
      loginAsPortal,
      loginWithCredentials,
      enterDemoMode: (r: UserRole = "shg_leader") => loginAsPortal(r),
      exitDemoMode: () => {
        void signOut();
      },
      signOut,
    };
  }, [activeRole, loading, loginAsPortal, loginWithCredentials, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return ctx;
}
