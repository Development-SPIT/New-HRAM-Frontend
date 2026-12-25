
"use client";

import { useAuthStore } from "@/app/(auth)/store/authStore";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { getLandingRoute } from "@/app/utils/permissionUtils";
import LogoLoader from "@/app/(common)/(components)/(models)/LogoLoader";

/**
 * Entry routes where an already-authenticated user should be bounced away to their landing page.
 * Intermediate/flow routes (like /set-new-password, /set-forgot-password, /two-step-verify, /renewal-page)
 * must NOT trigger auto-redirection.
 * "/" only forwards to /sign-in, so it is not listed here.
 * Signed-in users who open Sign in / Sign up are sent to their landing page.
 */
const ENTRY_AUTH_ROUTES = ["/sign-in", "/sign-up"];

const AuthGuard = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const { isAuthenticated, isAuthInitializing, user } = useAuthStore();

  const isPublicRoute = PUBLIC_ROUTES.includes(pathname);
  const isEntryAuthRoute = ENTRY_AUTH_ROUTES.includes(pathname);

  // User must set a permanent password before they can access protected areas
  const mustSetPassword =
    user != null &&
    (user.passwordSet === false || user.force_password_change === true);

  useEffect(() => {
    if (isAuthInitializing) return;

    // 1. User not logged in -> redirect to sign-in
    if (!isAuthenticated && !isPublicRoute) {
      router.replace("/sign-in");
      return;
    }

    // 2. User logged in but has a temporary/un-set password
    if (isAuthenticated && mustSetPassword) {
      // If already on set-new-password, stay there!
      if (pathname === "/set-new-password") {
        return;
      }
      // The account comes from the session — no id in the URL.
      router.replace("/set-new-password");
      return;
    }

    // 3. User logged in on protected route -> track last visited route with query params
    if (isAuthenticated && !isPublicRoute) {
      const query = searchParams?.toString();
      const fullPath = query ? `${pathname}?${query}` : pathname;
      try {
        localStorage.setItem("last_visited_route", fullPath);
      } catch (e) {
        console.error("Failed to save last_visited_route", e);
      }
      return;
    }

    // 4. User already logged in visiting an entry auth page (/, /sign-in, /sign-up) -> redirect to the saved route or landing page
    if (isAuthenticated && isEntryAuthRoute) {
      const savedRoute = localStorage.getItem("last_visited_route");
      const targetRoute =
        savedRoute && !PUBLIC_ROUTES.includes(savedRoute)
          ? savedRoute
          : getLandingRoute();
      router.replace(targetRoute);
      return;
    }
  }, [
    pathname,
    searchParams,
    router,
    isAuthenticated,
    isAuthInitializing,
    isPublicRoute,
    isEntryAuthRoute,
    mustSetPassword,
  ]);

  if (isAuthInitializing) {
    return <LogoLoader fullPage label="Checking session..." />;
  }

  // Prevent flash of sign-in page when user is already authenticated
  if (isAuthenticated && isEntryAuthRoute) {
    return <LogoLoader fullPage label="Checking session..." />;
  }

  // Forced password change: no protected page may mount until it is done.
  if (isAuthenticated && mustSetPassword && pathname !== "/set-new-password") {
    return <LogoLoader fullPage label="Checking session..." />;
  }

  return <>{children}</>;
};

export default AuthGuard;