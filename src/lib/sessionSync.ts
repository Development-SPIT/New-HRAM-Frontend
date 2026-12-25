/**
 * Cross-tab session synchronisation — one browser, one identity.
 *
 * All tabs of a browser share ONE cookie jar, so they share one session. The
 * bug this fixes: Tab A renders the app for Admin; in Tab B someone signs in as
 * another user (or opens a reset link and signs out). The cookies now belong to
 * the new identity but Tab A still shows Admin's menus, data and permissions
 * from memory, and its next click runs as the new user.
 *
 * The rules enforced here:
 *   1. Every tab remembers the fingerprint of the session it booted with
 *      (`session.fingerprint` from GET /auth/me) and sends it as
 *      `x-session-fp` on every API call. The backend answers 409
 *      `sessionChanged` when it no longer matches → the tab hard-reloads.
 *   2. Sign-in / sign-out are broadcast (BroadcastChannel + storage event
 *      fallback). A tab whose identity is no longer current hard-reloads — a
 *      full reload is the only way to be sure no in-memory state of the
 *      previous user survives (zustand stores, react-query caches, …).
 *   3. When a tab regains focus it re-checks /auth/me (throttled).
 *
 * Pages that must stay put while another tab changes identity (the public
 * password-link pages) are listed in SYNC_EXEMPT_ROUTES.
 */

import { useAuthStore } from "@/app/(auth)/store/authStore";

export type AuthEventType = "login" | "logout";

interface AuthEvent {
  type: AuthEventType;
  /** Fingerprint of the session that is current after the event. */
  fp?: string | null;
  /** Unique id of the tab that sent it — tabs ignore their own events. */
  origin: string;
  at: number;
}

const CHANNEL_NAME = "norbik-hrms-auth";
const STORAGE_KEY = "na:auth-event";
/** Pre-namespacing keys some tabs may still listen to. */
const LEGACY_KEYS = { login: "login-event", logout: "logout-event" } as const;

export const SESSION_FP_HEADER = "x-session-fp";

/** Routes where identity changes in OTHER tabs must not move this tab. */
export const SYNC_EXEMPT_ROUTES = [
  "/set-forgot-password",
  "/forgot-password",
  "/verify-forgot-pass-otp",
  "/sign-up",
  "/verify-email-otp",
  "/plan-payment",
];

/**
 * "/" forwards to /sign-in, and AuthGuard sends a signed-in user on to their own
 * landing page once the new session has loaded. The landing page cannot be
 * worked out here: this tab still holds the previous user's permissions.
 */
const HOME_ROUTE = "/";

const TAB_ID =
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

let channel: BroadcastChannel | null = null;
let started = false;
let reloading = false;
let lastFocusCheck = 0;

/** Fingerprint of the session this tab is currently showing. */
export function getTabSessionFingerprint(): string | null {
  const s: any = useAuthStore.getState().session;
  return (s?.fingerprint ?? s?.session_id ?? null) || null;
}

function currentPath(): string {
  return typeof window === "undefined" ? "" : window.location.pathname;
}

function isExemptRoute(path = currentPath()): boolean {
  return SYNC_EXEMPT_ROUTES.some((r) => path === r || path.startsWith(`${r}/`));
}

/**
 * Hard navigation. Never router.push: a soft navigation keeps every in-memory
 * store of the previous identity alive.
 */
export function hardReload(target?: string): void {
  if (typeof window === "undefined" || reloading) return;
  reloading = true;
  if (target && target !== window.location.pathname) {
    window.location.replace(target);
  } else {
    window.location.reload();
  }
}

export function broadcastAuthEvent(type: AuthEventType, fp?: string | null): void {
  if (typeof window === "undefined") return;
  const event: AuthEvent = { type, fp: fp ?? null, origin: TAB_ID, at: Date.now() };
  try {
    channel?.postMessage(event);
  } catch {
    /* ignore */
  }
  try {
    // storage events fire in OTHER tabs only — also covers browsers without
    // BroadcastChannel and tabs that have not started the channel yet.
    localStorage.setItem(STORAGE_KEY, JSON.stringify(event));
    localStorage.setItem(LEGACY_KEYS[type], String(event.at));
  } catch {
    /* storage may be unavailable */
  }
}

function handleEvent(event: AuthEvent | null): void {
  if (!event || event.origin === TAB_ID) return;
  const { isAuthenticated } = useAuthStore.getState();
  const mine = getTabSessionFingerprint();

  if (event.type === "logout") {
    if (isExemptRoute()) return;
    if (isAuthenticated) hardReload("/sign-in");
    return;
  }

  // login in another tab
  if (event.fp && mine && event.fp === mine) return; // same session — nothing to do
  if (isExemptRoute()) return;
  if (isAuthenticated) {
    // A different identity now owns the cookies: drop everything in memory.
    hardReload(HOME_ROUTE);
  } else if (["/", "/sign-in"].includes(currentPath())) {
    hardReload(HOME_ROUTE);
  }
}

async function verifyOnFocus(): Promise<void> {
  if (document.visibilityState === "hidden") return;
  const now = Date.now();
  if (now - lastFocusCheck < 5_000) return;
  lastFocusCheck = now;

  const { isAuthenticated } = useAuthStore.getState();
  if (!isAuthenticated || isExemptRoute()) return;

  const before = getTabSessionFingerprint();
  try {
    // Lazy import keeps this module free of a session.ts ↔ sessionSync.ts cycle.
    const { probeSessionFingerprint } = await import("@/app/(auth)/api/session");
    const fp = await probeSessionFingerprint();
    if (fp === undefined) return; // network problem — try again later
    if (fp === null) {
      hardReload("/sign-in"); // session ended elsewhere
    } else if (before && fp !== before) {
      hardReload(HOME_ROUTE); // another user signed in
    }
  } catch {
    /* ignore */
  }
}

/** Starts listening. Idempotent; call once from AuthProvider. */
export function startSessionSync(): () => void {
  if (typeof window === "undefined" || started) return () => undefined;
  started = true;

  if (typeof BroadcastChannel !== "undefined") {
    try {
      channel = new BroadcastChannel(CHANNEL_NAME);
      channel.onmessage = (e) => handleEvent(e.data as AuthEvent);
    } catch {
      channel = null;
    }
  }

  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY && e.newValue) {
      try {
        handleEvent(JSON.parse(e.newValue));
      } catch {
        /* ignore */
      }
    }
  };
  const onFocus = () => void verifyOnFocus();

  window.addEventListener("storage", onStorage);
  window.addEventListener("focus", onFocus);
  document.addEventListener("visibilitychange", onFocus);

  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("focus", onFocus);
    document.removeEventListener("visibilitychange", onFocus);
    try {
      channel?.close();
    } catch {
      /* ignore */
    }
    channel = null;
    started = false;
  };
}

/** Called by the axios interceptor when the backend answers 409 sessionChanged. */
export function handleSessionChanged(): void {
  if (isExemptRoute()) return;
  hardReload(HOME_ROUTE);
}
