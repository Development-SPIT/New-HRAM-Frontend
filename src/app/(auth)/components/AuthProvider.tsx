// providers/AuthProvider.tsx

"use client";

import { useEffect } from "react";
import { fetchInitialSession } from "@/app/(auth)/api/session";
import { useAuthStore } from "@/app/(auth)/store/authStore";
import { startSessionSync } from "@/lib/sessionSync";
import { PUBLIC_ROUTES } from "@/constants/routes";
// Installs X-API-KEY / withCredentials defaults and the session interceptors
// for every route — auth pages are outside (modules)/layout.
import "@/lib/axiosConfig";

/**
 * Boots the session before the app renders.
 *
 * On every page load the browser sends the HttpOnly auth cookies to
 * `GET /auth/me`; the response becomes the auth store. Nothing about the user —
 * id, role, permissions, org schema — is read from a JS-visible cookie or from
 * localStorage any more, so an injected script has nothing to lift and a
 * tampered client value cannot change what the UI believes.
 *
 * `AuthGuard` blocks rendering while `isAuthInitializing` is true, which is what
 * lets the synchronous permission helpers stay synchronous.
 */
export default function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const logout = useAuthStore((state) => state.logout);
  const setAuthInitializing = useAuthStore(
    (state) => state.setAuthInitializing,
  );

  // One browser = one identity: follow sign-ins / sign-outs of other tabs.
  useEffect(() => startSessionSync(), []);

  useEffect(() => {
    let cancelled = false;

    const initializeAuth = async () => {
      try {
        const session = await fetchInitialSession(
          PUBLIC_ROUTES.includes(window.location.pathname),
        );
        if (cancelled) return;

        if (!session) {
          logout();
        }
      } catch (error) {
        if (cancelled) return;
        // 401 here is the normal "not signed in" path, not an error worth
        // surfacing — AuthGuard redirects to /sign-in from the store state.
        logout();
      } finally {
        if (!cancelled) setAuthInitializing(false);
      }
    };

    initializeAuth();

    return () => {
      cancelled = true;
    };
  }, [logout, setAuthInitializing]);

  return <>{children}</>;
}
