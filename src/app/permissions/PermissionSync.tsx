"use client";

import { Fragment, ReactNode, useEffect, useMemo } from "react";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/app/(auth)/store/authStore";
import { requestSessionRefresh } from "@/app/(auth)/api/session";

/**
 * NA-2977 — permission changes apply without a hard refresh.
 *
 * Why this exists: permissions are loaded from /auth/me once, when the app
 * boots. Next.js page changes are client-side, so nothing re-read them after
 * an admin edited a role, and ~95 screens check permissions with plain helper
 * functions (hasActionPermission, hasSpecialPermission, PermissionWrapper…)
 * that don't re-render when the store changes.
 *
 * What it does:
 *  1. Re-reads the session on every route change and when the tab regains
 *     focus (throttled to once per 10s in requestSessionRefresh).
 *  2. When the permission set, role or branch access actually changes,
 *     re-mounts the wrapped UI so every screen re-evaluates its checks —
 *     including values a page computed once in state/memo.
 *     An unchanged refresh produces the same version, so nothing re-mounts.
 */
function fingerprint(value: unknown): string {
  // djb2 over the JSON — cheap, and only recomputed when the store changes.
  const json = JSON.stringify(value ?? null);
  let h = 5381;
  for (let i = 0; i < json.length; i++) h = ((h << 5) + h + json.charCodeAt(i)) | 0;
  return `${json.length}:${h}`;
}

export default function PermissionSync({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const permissions = useAuthStore((s) => s.permissions);
  const roleId = useAuthStore((s) => (s.role as any)?.role_id ?? null);
  const branchAccess = useAuthStore((s) => s.branchAccess);

  const version = useMemo(
    () => fingerprint([roleId, permissions, branchAccess]),
    [roleId, permissions, branchAccess],
  );

  // 1a. route change
  useEffect(() => {
    if (isAuthenticated) requestSessionRefresh();
  }, [pathname, isAuthenticated]);

  // 1b. coming back to the tab (role may have been edited in another tab/browser)
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") requestSessionRefresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
    };
  }, []);

  // 2. re-mount only when access really changed
  return <Fragment key={version}>{children}</Fragment>;
}
