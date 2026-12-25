import axios from "axios";
import { useAuthStore, type SessionPayload } from "../store/authStore";
import { useLoginUserStore } from "@/app/store/userStore";
import {
  claimStorageForIdentity,
  identityKey,
  wipeSessionStorageState,
} from "@/lib/appStorage";
import { broadcastAuthEvent } from "@/lib/sessionSync";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_HRMS_API_URL;

/**
 * Session transport.
 *
 * Every call here sends `withCredentials: true` so the browser attaches the
 * HttpOnly auth cookies. The frontend never reads or writes those cookies
 * itself — it asks the server who it is (`/auth/me`) and asks the server to
 * end the session (`/auth/logout`).
 *
 * Deliberately its own axios instance: interceptors registered on the global
 * `axios` object do not apply here. A 401 from /auth/me is the ordinary
 * "nobody is signed in" answer during boot, and it must not be mistaken for a
 * session that just expired — otherwise loading a public page while signed out
 * would bounce the visitor to /sign-in. AuthGuard decides that instead.
 */
const sessionClient = axios.create({
  withCredentials: true,
  headers: {},
});

/**
 * Fetches the signed-in user's context and pushes it into the auth store.
 * Returns null when there is no valid session.
 */
export async function fetchSession(): Promise<SessionPayload | null> {
  if (!API_URL) return null;

  const response = await sessionClient.get<SessionPayload>(`${API_URL}/auth/me`);

  const payload = response.data;
  if (!payload?.user) return null;

  // Storage written by a previous, different user of this browser is wiped
  // BEFORE anything of the new identity is written.
  claimStorageForIdentity(
    identityKey(payload.organization?.organization_id, payload.user.system_user_id),
  );

  useAuthStore.getState().setSession(payload);

  // 👇 sync the legacy store so the sidebar and other old consumers update
  const prev = useLoginUserStore.getState().loginUser ?? {};
  useLoginUserStore.getState().setLoginUser({
    ...prev,
    user_id: payload.user.user_id,
    first_name: payload.user.first_name,
    last_name: payload.user.last_name,
    email: payload.user.email,
    profile_image: payload.user.profile_image,
    role_id: payload.role?.role_id,
    role_name: payload.role?.role_name,
  });

  return payload;
}

/**
 * Loads the session when the app starts. "Too many requests" (429) says nothing
 * about the session, so the call waits and tries again instead of treating the
 * user as signed out. Public pages do not wait: they work without a session.
 */
export async function fetchInitialSession(
  isPublicPage: boolean,
): Promise<SessionPayload | null> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await fetchSession();
    } catch (error: any) {
      if (error?.response?.status !== 429 || isPublicPage || attempt === 4) {
        throw error;
      }
      const seconds = Number(error.response.headers?.["retry-after"]) || 5;
      await new Promise((resolve) =>
        setTimeout(resolve, Math.min(seconds, 60) * 1000),
      );
    }
  }
}

/**
 * Re-reads the session from the server. Call this after anything that can
 * change the user's own role or permissions, so the change lands without a
 * re-login.
 */
export async function refreshSession(): Promise<SessionPayload | null> {
  try {
    return await fetchSession();
  } catch {
    return null;
  }
}

let refreshInFlight: Promise<SessionPayload | null> | null = null;
let lastRefreshAt = 0;
const REFRESH_MIN_INTERVAL_MS = 10_000;

/**
 * Re-reads the signed-in user's permissions (and role / branch access) from
 * the server so a role edit lands without a reload — NA-2977.
 *
 * - Concurrent calls share one request.
 * - Without `force`, calls within 10s of the last refresh are skipped, so
 *   route changes and tab-focus events don't flood /auth/me.
 * - `force: true` is for "I just changed permissions" (role save).
 * - Never logs the user out: a failed refresh keeps the current state; real
 *   session expiry is still handled by the axios interceptor / AuthGuard.
 */
export function requestSessionRefresh(
  { force = false }: { force?: boolean } = {},
): Promise<SessionPayload | null> {
  if (!useAuthStore.getState().isAuthenticated) return Promise.resolve(null);
  if (refreshInFlight) return refreshInFlight;
  if (!force && Date.now() - lastRefreshAt < REFRESH_MIN_INTERVAL_MS) {
    return Promise.resolve(null);
  }
  lastRefreshAt = Date.now();
  refreshInFlight = refreshSession().finally(() => {
    refreshInFlight = null;
  });
  return refreshInFlight;
}

/**
 * Asks the server which session the browser's cookies belong to right now.
 *   string    → fingerprint of the live session
 *   null      → no session (401)
 *   undefined → could not tell (network / server error)
 * Does not touch the auth store.
 */
export async function probeSessionFingerprint(): Promise<string | null | undefined> {
  if (!API_URL) return undefined;
  try {
    const response = await sessionClient.get<SessionPayload>(`${API_URL}/auth/me`);
    const s: any = response.data?.session;
    return (s?.fingerprint ?? s?.session_id ?? null) || null;
  } catch (error: any) {
    return error?.response?.status === 401 ? null : undefined;
  }
}

/**
 * Ends the session on the server.
 *
 * This is the only way to actually log out: `Cookies.remove()` cannot touch an
 * HttpOnly cookie, so the old client-side logout left the session alive on the
 * backend even though the UI had returned to the sign-in page.
 */
export async function logoutRequest(): Promise<void> {
  if (!API_URL) return;

  await sessionClient.post(`${API_URL}/auth/logout`, {});
}

/** Wipes session-scoped browser state while keeping display preferences. */
export function clearClientSessionState(): void {
  wipeSessionStorageState();
}

/**
 * Full logout: tell the server first (it clears the HttpOnly cookies and
 * deactivates the session row), then drop local state and redirect.
 *
 * The server call is best-effort — if it fails we still clear the client so the
 * user is not stranded, but the session row stays until it expires.
 */
export async function performLogout(
  redirectUrl: string | null = "/sign-in",
): Promise<void> {
  try {
    await logoutRequest();
  } catch (error) {
    console.error("Logout request failed:", error);
  }

  useAuthStore.getState().logout();
  useLoginUserStore.getState().clearLoginUser?.();
  clearClientSessionState();
  // The theme preference is deliberately left alone: resetting it here flipped
  // every other open tab (and the app before the redirect) to the OS theme.
  // The next sign-in sets it — the saved one, or the default — anyway.

  if (typeof window !== "undefined") {
    // Every other tab of this browser shares the cookies that were just
    // cleared — tell them, so none keeps showing the old identity.
    broadcastAuthEvent("logout");
    if (redirectUrl) window.location.replace(redirectUrl);
  }
}
