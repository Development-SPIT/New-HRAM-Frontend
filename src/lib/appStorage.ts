/**
 * Safe browser storage + storage ownership.
 *
 * localStorage is shared by every user who ever signs in on this browser.
 * Keys like `selectedCustomView`, `assetTableVisibleColumns`,
 * `last_visited_route`, `login_user_profile` were written for user A and read
 * back for user B whenever A's session ended without an explicit logout
 * (expiry, closed tab, force logout from another device).
 *
 * `claimStorageForIdentity()` runs every time a session is loaded. When the
 * identity (organisation + user) differs from the one that last wrote to this
 * browser's storage, all session-scoped storage is wiped first. Only display
 * preferences listed in PRESERVED_KEYS survive.
 *
 * Every accessor is wrapped in try/catch: storage throws in private mode, with
 * blocked site data and when the quota is full.
 */

export const STORAGE_OWNER_KEY = "na:storage-owner";

/** Display-only preferences that may survive a logout or a user switch. */
export const PRESERVED_KEYS = ["primaryColor", "themeMode", "theme_preferences"];

/**
 * Written during sign-up / plan selection BEFORE anyone is signed in and read
 * right after the first sign-in. Kept only when storage has no owner yet.
 */
export const ONBOARDING_KEYS = ["selectedPlanId", "selectedPlanTrial", "paymentMode", "subscriptionId"];

/**
 * Written by /sign-up for the current registration attempt and read by
 * /verify-email-otp (and the payment pages). Replaced on every new attempt
 * (clearRegistrationState) and never wiped by a session claim.
 */
export const REGISTRATION_KEYS = [
  "userId",
  "registeredEmail",
  "registeredPhoneNumber",
  "schema",
  "billingOrgId",
  "assetUserId",
];

/** sessionStorage prefix of the registration OTP countdown deadline. */
export const REGISTRATION_OTP_DEADLINE_PREFIX = "otp-deadline:register:";

/**
 * Drops everything a previous registration attempt left behind, so a new
 * sign-up can never pick up a stale user id. Touches only these keys.
 */
export function clearRegistrationState(): void {
  REGISTRATION_KEYS.forEach((k) => safeStorage.remove(k));
  try {
    if (typeof window === "undefined") return;
    Object.keys(window.sessionStorage)
      .filter((k) => k.startsWith(REGISTRATION_OTP_DEADLINE_PREFIX))
      .forEach((k) => window.sessionStorage.removeItem(k));
  } catch {
    /* ignore */
  }
}

export const safeStorage = {
  get(key: string): string | null {
    try {
      return typeof window === "undefined" ? null : window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string): void {
    try {
      if (typeof window !== "undefined") window.localStorage.setItem(key, value);
    } catch {
      /* ignore */
    }
  },
  remove(key: string): void {
    try {
      if (typeof window !== "undefined") window.localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  },
  getJSON<T = any>(key: string, fallback: T): T {
    const raw = safeStorage.get(key);
    if (raw === null) return fallback;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  },
};

/** Wipes everything except PRESERVED_KEYS (+ `extraKeep`) and all sessionStorage. */
export function wipeSessionStorageState(extraKeep: string[] = []): void {
  if (typeof window === "undefined") return;
  const keep: Record<string, string> = {};
  [...PRESERVED_KEYS, ...extraKeep].forEach((k) => {
    const v = safeStorage.get(k);
    if (v !== null) keep[k] = v;
  });
  try {
    window.localStorage.clear();
  } catch {
    /* ignore */
  }
  try {
    window.sessionStorage.clear();
  } catch {
    /* ignore */
  }
  Object.entries(keep).forEach(([k, v]) => safeStorage.set(k, v));
}

export function identityKey(orgId: unknown, userId: unknown): string | null {
  if (orgId === null || orgId === undefined || userId === null || userId === undefined) return null;
  return `${orgId}:${userId}`;
}

/**
 * Makes this browser's storage belong to `identity`. Returns true when storage
 * of a previous, different identity was wiped.
 */
export function claimStorageForIdentity(identity: string | null): boolean {
  if (!identity || typeof window === "undefined") return false;
  const owner = safeStorage.get(STORAGE_OWNER_KEY);
  if (owner === identity) return false;
  // Wipe the previous identity's state. The sign-up / plan hand-over keys
  // are written BEFORE anyone is signed in, so they must survive whichever
  // identity signs in next (a different owner used to lose them too, which
  // dropped the chosen plan / payment mode after the first login).
  wipeSessionStorageState([...ONBOARDING_KEYS, ...REGISTRATION_KEYS]);
  safeStorage.set(STORAGE_OWNER_KEY, identity);
  return true;
}
