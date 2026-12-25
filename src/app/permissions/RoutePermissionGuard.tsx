"use client";

import { useAuthStore } from "@/app/(auth)/store/authStore";
import {
  AccessRule,
  getLandingRoute,
  getStoredPermissions,
} from "@/app/utils/permissionUtils";
import { AlertTriangle } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";

interface RoutePermissionGuardProps {
  moduleName?: string;
  anyOf?: AccessRule[];             // Replaces moduleName/submoduleName: any one opens the page
  submoduleName?: string;           // Optional for flexibility
  requiredAction?: string;          // e.g., "CREATE", "UPDATE"
  children: ReactNode;
}

type PermissionAction = { id?: number; code: string; isAllowed: boolean };
type PermissionSubmodule = { id?: number; name: string; actions?: PermissionAction[] };
type PermissionModule = { id?: number; name: string; submodules?: PermissionSubmodule[] };

function normalize(value?: string): string {
  return (value ?? "").toString().trim().toLowerCase();
}

// Renamed function to avoid conflict with state variable
function checkPermission(
  moduleName: string,
  submoduleName: string | undefined,
  action: string
): boolean {
  const permissions = getStoredPermissions() as PermissionModule[];

  const normalizedModule = normalize(moduleName);
  const normalizedAction = normalize(action);

  const mod = permissions.find((m) => normalize(m.name) === normalizedModule);
  if (!mod) return false;

  if (!Array.isArray(mod.submodules) || mod.submodules.length === 0) {
    return true;
  }

  // 🔴 If submoduleName equals moduleName → check ANY submodule
  if (!submoduleName || normalize(submoduleName) === normalizedModule) {
    return mod.submodules.some((sub) =>
      (sub.actions || []).some(
        (a) => normalize(a.code) === normalizedAction && a.isAllowed
      )
    );
  }

  const normalizedSubmodule = normalize(submoduleName);
  const sub = mod.submodules.find((s) => normalize(s.name) === normalizedSubmodule);
  if (!sub) return false;

  return (sub.actions || []).some(
    (a) => normalize(a.code) === normalizedAction && a.isAllowed
  );
}

export function RoutePermissionGuard({
  moduleName = "",
  anyOf,
  submoduleName,
  requiredAction = "VIEW",
  children,
}: RoutePermissionGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  // Re-evaluate whenever the server-issued permissions change (initial
  // /auth/me hydration, or a refresh after the user's own role was edited).
  const permissions = useAuthStore((state) => state.permissions);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isAuthInitializing = useAuthStore((state) => state.isAuthInitializing);

  useEffect(() => {
    if (isAuthInitializing || !isAuthenticated) return;
    const allowed = anyOf
      ? anyOf.some((r) =>
          checkPermission(r.module, r.submodule, requiredAction),
        )
      : checkPermission(moduleName, submoduleName, requiredAction);
    setHasPermission(allowed);
  }, [
    moduleName,
    anyOf,
    submoduleName,
    requiredAction,
    permissions,
    isAuthInitializing,
    isAuthenticated,
  ]);

  if (isAuthInitializing || !isAuthenticated || hasPermission === null) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-gray-600 dark:text-gray-400">Checking permissions...</p>
      </div>
    );
  }

 if (!hasPermission) {
  // Resolved only on the denied screen, so the helper's console logs don't fire on every render
  const landingRoute = getLandingRoute();
  // If the landing route is this same page, the button would just loop back here
  const canRedirect = landingRoute !== pathname;

  return (
    <div className="flex items-center justify-center min-h-[90vh]">
      <div className="text-center space-y-4 p-8">
        <div className="flex justify-center">
          <div className="rounded-full bg-red-100 dark:bg-red-900/30 p-4">
            <AlertTriangle className="h-12 w-12 text-red-600 dark:text-red-400" />
          </div>
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold text-main">Access Denied</h2>
          <p className="text-sub max-w-md">
            You do not have permission to access this page.
          </p>
        </div>
        {canRedirect && (
          <button
            onClick={() => router.replace(landingRoute)}
            className="mt-4 px-6 py-2 bg-primary-100 text-foreground rounded-md hover:bg-primary-90 transition-colors"
          >
            Go to Home
          </button>
        )}
      </div>
    </div>
  );
}

  return <>{children}</>;
}