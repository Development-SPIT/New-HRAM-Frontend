import { create } from "zustand";

/**
 * Single source of truth for "who is signed in".
 *
 * Everything in here is hydrated from `GET /auth/me`, which the browser
 * authenticates with HttpOnly cookies it sends automatically. Nothing in this
 * store is read from `document.cookie` / js-cookie any more, and nothing here
 * is persisted to localStorage — an injected script has no cookie or storage
 * key to steal, and a stale tab cannot resurrect a dead session.
 */

export interface SessionUser {
  /** Tenant-scoped user id (formerly the `main_user_id` cookie). */
  user_id: number | null;
  /** Alias kept so existing call sites read naturally. */
  main_user_id: number | null;
  /** Account-scoped id in the public schema (formerly `system_user_id`). */
  system_user_id: number | null;
  first_name?: string | null;
  last_name?: string | null;
  email?: string | null;
  profile_image?: string | null;
  passwordSet?: boolean | null;
  force_password_change?: boolean | null;
}

export interface SessionRole {
  role_id: number | null;
  role_name: string | null;
  is_compulsary: boolean;
}

export interface SessionOrganization {
  organization_id: number | null;
  organization_schema_name: string | null;
  billingOrgId: number | null;
}

export interface SessionInfo {
  /** Fingerprint of the session (NOT the secret session id). */
  session_id: string | null;
  fingerprint?: string | null;
  access_expires_at: number | null;
  refresh_expires_at: number | null;
  /** Idle time left before the session can no longer be refreshed, in ms. */
  expires_in_ms: number | null;
}

/** Shape returned by `GET /auth/me`. */
export interface SessionPayload {
  authenticated?: boolean;
  user: SessionUser;
  role: SessionRole;
  permissions?: any;
  permissionToken?: string | null;
  branch_access?: any[];
  organization?: SessionOrganization;
  session: SessionInfo;
}

interface AuthState {
  user: SessionUser | null;
  role: SessionRole | null;
  organization: SessionOrganization | null;
  /** Module tree used by every `hasActionPermission` check. */
  permissions: any[];
  permissionToken: string | null;
  branchAccess: any[];
  session: SessionInfo | null;

  isAuthenticated: boolean;
  isAuthInitializing: boolean;

  setSession: (payload: SessionPayload | null) => void;
  setUser: (user: SessionUser | null) => void;
  setAuthInitializing: (loading: boolean) => void;
  logout: () => void;
}

const EMPTY_SESSION = {
  user: null,
  role: null,
  organization: null,
  permissions: [] as any[],
  permissionToken: null,
  branchAccess: [] as any[],
  session: null,
  isAuthenticated: false,
};

/**
 * `/auth/me` returns the policy object the backend builds for the role. The UI
 * has always worked with the `modules` array inside it, so normalise here once
 * instead of at every call site.
 */
const normalizePermissions = (permissions: any): any[] => {
  if (!permissions) return [];
  if (Array.isArray(permissions)) return permissions;
  if (Array.isArray(permissions.modules)) return permissions.modules;
  return [];
};

export const useAuthStore = create<AuthState>((set) => ({
  ...EMPTY_SESSION,
  isAuthInitializing: true,

  setSession: (payload) => {
    if (!payload || !payload.user) {
      set({ ...EMPTY_SESSION });
      return;
    }

    set({
      user: payload.user,
      role: payload.role ?? null,
      organization: (payload as any).organization ?? null,
      permissions: normalizePermissions(payload.permissions),
      permissionToken: payload.permissionToken ?? null,
      branchAccess: payload.branch_access ?? [],
      session: payload.session ?? null,
      isAuthenticated: true,
    });
  },

  // Kept for backwards compatibility with older call sites.
  setUser: (user) =>
    set({
      user,
      isAuthenticated: !!user,
    }),

  setAuthInitializing: (loading) =>
    set({
      isAuthInitializing: loading,
    }),

  logout: () => set({ ...EMPTY_SESSION }),
}));

// ---------------------------------------------------------------------------
// Non-React accessors.
//
// Plenty of call sites are plain async functions (API modules, axios
// interceptors) rather than components. They used to call `Cookies.get(...)`;
// they call these instead.
// ---------------------------------------------------------------------------

/** Tenant-scoped user id — the old `main_user_id` cookie. */
export const getCurrentUserId = (): number | null =>
  useAuthStore.getState().user?.main_user_id ?? null;

/** Account-scoped user id — the old `system_user_id` cookie. */
export const getSystemUserId = (): number | null =>
  useAuthStore.getState().user?.system_user_id ?? null;

/** Signed-in user's role id — the old `role_id` cookie. */
export const getCurrentRoleId = (): number | null =>
  useAuthStore.getState().role?.role_id ?? null;

export const getOrganizationId = (): number | null =>
  useAuthStore.getState().organization?.organization_id ?? null;

export const getOrganizationSchemaName = (): string | null =>
  useAuthStore.getState().organization?.organization_schema_name ?? null;

export const getPermissionModules = (): any[] =>
  useAuthStore.getState().permissions ?? [];

export const getBranchAccess = (): any[] =>
  useAuthStore.getState().branchAccess ?? [];

/** Billing-side organisation id of the signed-in tenant (formerly localStorage "billingOrgId"). */
export const getBillingOrgId = (): number | null =>
  useAuthStore.getState().organization?.billingOrgId ?? null;

/** Fingerprint of the session this tab booted with. */
export const getSessionFingerprint = (): string | null => {
  const s = useAuthStore.getState().session;
  return s?.fingerprint ?? s?.session_id ?? null;
};

export const getSessionId = (): string | null =>
  useAuthStore.getState().session?.session_id ?? null;

/** Milliseconds until the session can no longer be refreshed, or null. */
export const getSessionExpiresInMs = (): number | null => {
  const session = useAuthStore.getState().session;
  if (!session?.refresh_expires_at) return session?.expires_in_ms ?? null;
  return Math.max(0, session.refresh_expires_at - Date.now());
};
