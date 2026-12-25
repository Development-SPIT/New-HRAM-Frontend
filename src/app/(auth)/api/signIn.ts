import { useFavoritesStore } from "@/app/store/favourites/favourites";
import { HRMS_PRODUCT_ID } from "@/services/subscription/subscriptionApi";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "sonner";
import { fetchSession, performLogout, logoutRequest, clearClientSessionState } from "./session";
import { useAuthStore } from "../store/authStore";
import { getLandingRoute } from "@/app/utils/permissionUtils";
import { claimStorageForIdentity, identityKey } from "@/lib/appStorage";
import { broadcastAuthEvent } from "@/lib/sessionSync";
import { resetThemePreference, saveThemePreference } from "@/lib/themePreference";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const BILLING_API_URL_Rest = process.env.NEXT_PUBLIC_BILLING_API_URL;

export async function loginUser(
  email: string,
  password: string,
  rememberMe: boolean,
) {
  try {
    const apiUrl = `${API_URL}/auth/login`;

    // End whatever session this browser holds (server-side) and drop its
    // cookies before signing in as someone else.
    try {
      await axios.post(
        `${API_URL}/auth/clear-cookies`,
        {},
        { withCredentials: true },
      );
    } catch (_) { }

    const response = await axios.post(
      apiUrl,
      { email, password, rememberMe },
      { withCredentials: true },
    );

    if (!response.data?.success) {
      return { error: response.data?.message || "Login failed" };
    }

    const {
      user_id,
      organization_schema_name,
      organization_id,
      billingOrgId,
      main_user_id,
      role_id,
      role,
      passwordSet,
      session_fingerprint,
      permissions,
      permissionToken,
      force_password_change,
      favourites,
      branch_access,
      userData,
      themePreferences,
    } = response.data.data;

    // A different user signed in on this browser before? Wipe their
    // storage before anything of this user is written.
    claimStorageForIdentity(identityKey(organization_id, user_id));

    localStorage.setItem("login_user_profile", JSON.stringify(userData));
    localStorage.setItem("me", JSON.stringify(userData));
    // a user without one gets the default instead of the previous user's.
    if (themePreferences) {
      saveThemePreference(themePreferences);
    } else {
      resetThemePreference();
    }
    handleRememberMe(email, rememberMe);

    // =============== LOGIN TIME DATA SET ==================================

    if (favourites) {
      useFavoritesStore.getState().setFavorites(favourites || {});
    }

    // Two-step login: password accepted, OTP pending — no session yet.
    if (response.data.data?.otp_required === true) {
      return { redirect: `/two-step-verify?userId=${user_id}`, error: null };
    }

    if (force_password_change === true) {
      try {
        await fetchSession();
      } catch {
        /* AuthGuard retries */
      }
      broadcastAuthEvent("login", session_fingerprint);
      return {
        redirect: `/set-new-password`,
        error: null,
      };
    }

    // The subscription is checked BEFORE the app loads the session. Once it
    // knows who signed in, AuthGuard leaves /sign-in for the app, so a
    // later check let an expired organisation in and then threw it out again.
    if (billingOrgId && passwordSet && !role?.is_compulsary) {
      const refuse = async () => {
        try {
          await logoutRequest();
        } catch (e) {
          console.error("Failed to revoke session on billing failure:", e);
        }
        useAuthStore.getState().logout();
        clearClientSessionState();
      };

      try {
        const subCheck = await axios.get(
          `${BILLING_API_URL_Rest}/auth/check-subscription`,
          { params: { orgId: billingOrgId, productId: HRMS_PRODUCT_ID } },
        );
        const { valid, isTrial, reason, message } = subCheck.data ?? {};

        // Expired, restricted or missing subscription. The sign-in screen
        // shows this as a message that stays on the form.
        if (valid === false) {
          await refuse();
          return {
            error:
              message ||
              "Your subscription has expired or is invalid. Please contact your administrator.",
            redirect: null,
            blocked: {
              reason: String(reason || ""),
              isTrial: Boolean(isTrial),
              expiredOn: subCheck.data?.renewal_date ?? null,
              planName: subCheck.data?.plan_name ?? null,
            },
          };
        }

        // Paid plan that is not cleared yet
        if (valid === true && !isTrial && reason !== null) {
          await refuse();
          return { error: message || "Subscription restricted.", redirect: null };
        }
      } catch (err) {
        console.error("Billing subscription check failed:", err);
        await refuse();
        return { error: "Unable to validate subscription. Try again later." };
      }
    }

    // Permissions are NOT cached in localStorage any more. The backend has
    // just issued the HttpOnly session cookies, so ask it who we are — that
    // response populates the auth store (user id, role, permissions, org
    // context) for the rest of the session. A tampered localStorage blob can
    // no longer influence what the UI shows.
    try {
      await fetchSession();
    } catch (sessionError) {
      console.error("Failed to load session after login:", sessionError);
    }

    // Identity (user id, billing org id, …) lives in the auth store loaded
    // from /auth/me — never in localStorage, where it outlived the session
    // and leaked into the next user's requests.
    // Tell the other tabs a (possibly different) identity is now signed in.
    broadcastAuthEvent("login", session_fingerprint);

    // NA-2830 (upstream): a new sign-in may be a different organisation —
    // forget the previous identity hint and notification cache so the bell
    // re-reads them from the new session. (claimStorageForIdentity above also
    // wipes everything when the identity changed; this covers the same user.)
    // "isLoggedIn" / "assetUserId" are no longer written or read — identity
    // comes from /auth/me, and "login-event" is written by broadcastAuthEvent.
    try {
      localStorage.removeItem("tenant_user_id");
      localStorage.removeItem("notifications_cache");
    } catch {
      /* storage unavailable */
    }

    // 🔹 Two-step verification: no session exists yet (server issues it
    // after POST /auth/verify-login-otp).
    if (response.data.data?.otp_required === true || role?.is_compulsary === true) {
      return { redirect: `/two-step-verify?userId=${user_id}` };
    }

    // 🔹 Password not set (non-trial/non-paid handled above)
    if (!passwordSet) {
      return { redirect: `/set-new-password` };
    }

    // The subscription was accepted above.
    if (billingOrgId) {
      return { redirect: getLandingRoute(), error: null };
    }

    // Default redirect if nothing else triggered
    return { redirect: `/organization-profile`, error: null };
  } catch (err: any) {
    console.error("Login error:", err);

    // 429: the sign-in was rate limited. Nest's default body reads
    // "ThrottlerException: Too Many Requests", which means nothing to a user,
    // so say what happened and what to do instead of relaying it.
    if (err?.response?.status === 429) {
      return { error: "Too many sign-in attempts. Please wait a minute and try again." };
    }

    const backendMessage =
      err?.response?.data?.message ||
      err?.message ||
      "An error occurred. Please try again.";

    return { error: backendMessage };
  }
}
///////
/**
 * The only cookie the frontend still writes.
 *
 * It holds a remembered email for the sign-in form — a convenience value, not a
 * credential — so it stays client-side. It now carries explicit `secure` and
 * `sameSite` attributes rather than the browser defaults, which is what the
 * audit flagged as missing on every client-set cookie.
 */
const REMEMBER_COOKIE_OPTIONS = {
  path: "/",
  sameSite: "strict" as const,
  secure: typeof window !== "undefined" && window.location.protocol === "https:",
};

function handleRememberMe(email: string, rememberMe: boolean) {
  // Purge legacy password cookie if it exists
  Cookies.remove("remembered_users", { path: "/" });
  Cookies.remove("remembered_users");

  if (rememberMe && email) {
    Cookies.set("remembered_email", email, {
      ...REMEMBER_COOKIE_OPTIONS,
      expires: 30,
    });
  } else {
    Cookies.remove("remembered_email", { path: "/" });
    Cookies.remove("remembered_email");
  }
}

/**
 * Logs the user out.
 *
 * The old version asked the server to log out and *then* tried to delete the
 * auth cookies with `Cookies.remove(...)`. Those cookies are HttpOnly, so every
 * one of those calls was a silent no-op; if the server call failed the user
 * stayed fully authenticated. `performLogout` makes the server the single
 * authority: it clears the cookies and deactivates the session row, and the
 * client only drops its own local state afterwards.
 */
export const handleLogout = async () => {
  await performLogout("/sign-in");
};


export const handleLogoutAllByUserId = async (userId: number) => {
  if (!userId) {
    console.error("userId not set!");
    return;
  }

  try {
    const path = `${process.env.NEXT_PUBLIC_API_URL}/auth/logout-all-by-id`;

    const response = await axios.post(
      path,
      { userId },
      {
        withCredentials: true,
        headers: {},
      },
    );

    void response;
    toast.success("User has been logged out from all devices.");
  } catch (error: any) {
    console.error("Error during logout-all by user:", error);
    toast.error(error?.response?.data?.message || "Failed to log out user.");
  }
};
