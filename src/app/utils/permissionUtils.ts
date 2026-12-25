/**
 * Permission utility functions for checking user permissions.
 *
 * Source of truth: the auth store, hydrated from `GET /auth/me` on every page
 * load. Permissions are no longer mirrored into localStorage — a value the user
 * (or an injected script) can edit is not a permission check, and the server
 * re-derives the module tree from the role on each session fetch, so a role
 * change now lands on the next page load instead of the next login.
 *
 * These helpers stay synchronous on purpose: `AuthGuard` holds rendering until
 * the session has been fetched, so by the time any component calls them the
 * store is populated.
 */

import { getPermissionModules, useAuthStore } from "@/app/(auth)/store/authStore";

type PermissionAction = { id?: number; code: string; isAllowed: boolean };
type PermissionAttr = { key: string; isSelected: boolean };
type PermissionSubmodule = {
  id?: number;
  name: string;
  actions?: PermissionAction[];
  attrs?: PermissionAttr[];
};
type PermissionModule = {
  id?: number;
  name: string;
  submodules?: PermissionSubmodule[];
};

/**
 * Normalize string for comparison
 */
function normalize(value?: string): string {
  return (value || "").toString().trim().toLowerCase();
}

/**
 * Server-issued permission modules for the signed-in user.
 *
 * Named `getStoredPermissions` for continuity with the ~70 call sites that
 * already import it; the "store" it reads is now in-memory, not localStorage.
 */
export function getStoredPermissions(): PermissionModule[] {
  const modules = getPermissionModules();
  return Array.isArray(modules) ? (modules as PermissionModule[]) : [];
}

export enum actionEnums {
  VIEW = 'VIEW',
  ADD = 'ADD',
  EDIT = 'EDIT',
  DELETE = 'DELETE',
  IMPORT = 'IMPORT',
  EXPORT = 'EXPORT',
  ASSIGN = 'ASSIGN',
  TOGGLE = "TOGGLE",
  PRINT= "PRINT"

}

/**
 * ACTION PERMISSION (existing)
 */
export function hasActionAllowed(
  moduleName: string,
  submoduleName: string,
  action: actionEnums = actionEnums.VIEW
): boolean {
  const permissions = getStoredPermissions();

  const mod = permissions.find((m) => normalize(m.name) === normalize(moduleName));
  if (!mod) return false;

  if (!Array.isArray(mod.submodules) || mod.submodules.length === 0) return true;

  const sub = mod.submodules.find((s) => normalize(s.name) === normalize(submoduleName));
  if (!sub) return false;

  return (sub.actions || []).some((a) => a.code === action && a.isAllowed === true);
}

export function hasActionPermission(
  moduleName: string,
  submoduleName: string,
  action: actionEnums
): boolean {
  return hasActionAllowed(moduleName, submoduleName, action);
}

/**
 * ✅ SPECIAL PERMISSION (ATTRS) — NO PARAM NEEDED
 */
export function hasSpecialPermission(
  moduleName: string,
  submoduleName: string,
  attrKey: string
): boolean {
  const permissions = getStoredPermissions();

  const mod = permissions.find((m) => normalize(m.name) === normalize(moduleName));
  if (!mod) return false;

  const sub = mod.submodules?.find(
    (s) => normalize(s.name) === normalize(submoduleName)
  );
  if (!sub) return false;

  return (sub.attrs || []).some(
    (a) => normalize(a.key) === normalize(attrKey) && a.isSelected === true
  );
}

/**
 * MODULE LEVEL
 */
export function hasModulePermission(
  moduleName: string,
  action: actionEnums = actionEnums.VIEW
): boolean {
  const permissions = getStoredPermissions();

  const mod = permissions.find((m) => normalize(m.name) === normalize(moduleName));
  if (!mod) return false;

  if (!Array.isArray(mod.submodules)) return false;

  return mod.submodules.some((sub) =>
    (sub.actions || []).some((a) => a.code === action && a.isAllowed)
  );
}

/**
 * MULTI SUBMODULE
 */
export function hasAnySubmodulePermission(
  moduleName: string,
  submodules: string[],
  action: actionEnums = actionEnums.VIEW
): boolean {
  return submodules.some((sub) =>
    hasActionAllowed(moduleName, sub, action)
  );
}



/**
 * Pages whose tabs are governed by different permissions. VIEW on any one of
 * them opens the page; each tab is still gated by its own permission.
 */
export type AccessRule = { module: string; submodule: string };

export function hasViewOnAny(rules: AccessRule[]): boolean {
  return rules.some((r) => hasActionAllowed(r.module, r.submodule));
}

const canView = (module: string, submodule: string) =>
  hasActionPermission(module, submodule, actionEnums.VIEW);

// Priority order: the first entry the user can VIEW wins.
// Fill in your real module / submodule names and routes.
const LANDING_CANDIDATES = [
  { module: "Organization Setting", submodule: "Profile", path: "/organization-profile" },
  // ...add every module that has a page
];

/** Returns the first viewable page, or null if the user can view none. */
export function findLandingRoute(): string | null {
  const perms = useAuthStore.getState().permissions; // import from authStore
  console.log(
    "landing check | modules loaded:",
    perms.length,
    LANDING_CANDIDATES.map((c) => [c.path, canView(c.module, c.submodule)]),
  );
  return LANDING_CANDIDATES.find((c) => canView(c.module, c.submodule))?.path ?? null;
}

/** For redirects: falls back to /user-profile, which every signed-in user can open. */

export function getLandingRoute(): string {
  const route = findLandingRoute();

  console.log("Selected landing route:", route);

  return route ?? "/user-profile" ;
}
