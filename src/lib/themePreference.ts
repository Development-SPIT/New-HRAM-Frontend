/**
 * Theme preference — ONE source of truth for every tab.
 *
 * Before: the preference was written to both sessionStorage and localStorage
 * and READ from sessionStorage first. sessionStorage is per tab, so every tab
 * kept the theme it had when it was opened; changing the theme in tab B left
 * tab A on the old one (even after a reload), and ThemeProvider additionally
 * wrote a second copy under `themeMode` / `primaryColor`.
 *
 * Now:
 *   - stored only in localStorage under `theme_preferences` (shared by all tabs
 *     of the browser; the server copy in users.theme_preferences stays the
 *     authority and is loaded at sign-in);
 *   - `saveThemePreference()` is the only writer — it also removes the old
 *     per-tab sessionStorage copy and keeps the legacy `themeMode` /
 *     `primaryColor` keys in step for older readers;
 *   - `subscribeThemePreference()` lets ThemeProvider follow changes made in
 *     other tabs (the browser fires `storage` events in every other tab).
 */

export type ThemeMode = "light" | "dark" | "system";

export interface ThemePreference {
  theme: ThemeMode;
  primaryColor: string;
  preset?: string;
}

export const THEME_PREF_KEY = "theme_preferences";
export const DEFAULT_THEME_PREFERENCE: ThemePreference = {
  theme: "system",
  primaryColor: "#0068FF",
  preset: "Ocean Blue",
};

const HEX = /^#[0-9a-f]{6}$/i;

function normalise(raw: any): ThemePreference | null {
  if (!raw || typeof raw !== "object") return null;
  const theme: ThemeMode = ["light", "dark", "system"].includes(raw.theme) ? raw.theme : "system";
  const primaryColor = typeof raw.primaryColor === "string" && HEX.test(raw.primaryColor)
    ? raw.primaryColor
    : DEFAULT_THEME_PREFERENCE.primaryColor;
  return { theme, primaryColor, preset: typeof raw.preset === "string" ? raw.preset : undefined };
}

export function parseThemePreference(value: string | null | undefined): ThemePreference | null {
  if (!value) return null;
  try {
    return normalise(JSON.parse(value));
  } catch {
    return null;
  }
}

/** Current preference (localStorage), falling back to the default. */
export function readThemePreference(): ThemePreference {
  if (typeof window === "undefined") return { ...DEFAULT_THEME_PREFERENCE };
  try {
    const stored = parseThemePreference(window.localStorage.getItem(THEME_PREF_KEY));
    if (stored) return stored;
    // One-time migration from the old per-tab copy.
    const legacy = parseThemePreference(window.sessionStorage.getItem(THEME_PREF_KEY));
    if (legacy) {
      saveThemePreference(legacy);
      return legacy;
    }
  } catch {
    /* storage unavailable */
  }
  return { ...DEFAULT_THEME_PREFERENCE };
}

/** The only writer. Shared by all tabs; other tabs are notified by the browser. */
export function saveThemePreference(pref: Partial<ThemePreference> | null): ThemePreference {
  const next = normalise({ ...readStoredOrDefault(), ...(pref ?? DEFAULT_THEME_PREFERENCE) })!;
  if (typeof window === "undefined") return next;
  try {
    const value = JSON.stringify(next);
    if (window.localStorage.getItem(THEME_PREF_KEY) !== value) {
      window.localStorage.setItem(THEME_PREF_KEY, value);
    }
    window.localStorage.setItem("themeMode", next.theme);
    window.localStorage.setItem("primaryColor", next.primaryColor);
    window.sessionStorage.removeItem(THEME_PREF_KEY);
  } catch {
    /* storage unavailable — the theme still applies in this tab */
  }
  return next;
}

/** Resets to the default (e.g. a user without saved preferences signs in). */
export function resetThemePreference(): ThemePreference {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(THEME_PREF_KEY);
    } catch {
      /* ignore */
    }
  }
  return saveThemePreference(DEFAULT_THEME_PREFERENCE);
}

function readStoredOrDefault(): ThemePreference {
  if (typeof window === "undefined") return { ...DEFAULT_THEME_PREFERENCE };
  try {
    return parseThemePreference(window.localStorage.getItem(THEME_PREF_KEY)) ?? { ...DEFAULT_THEME_PREFERENCE };
  } catch {
    return { ...DEFAULT_THEME_PREFERENCE };
  }
}

/** Calls `onChange` when another tab changes the preference (or on focus, as a fallback). */
export function subscribeThemePreference(onChange: (pref: ThemePreference) => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  let last = JSON.stringify(readThemePreference());
  const emitIfChanged = () => {
    const current = readThemePreference();
    const s = JSON.stringify(current);
    if (s !== last) {
      last = s;
      onChange(current);
    }
  };
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_PREF_KEY || e.key === null) emitIfChanged();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener("focus", emitIfChanged);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("focus", emitIfChanged);
  };
}
