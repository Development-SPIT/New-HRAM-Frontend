"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * NA-2852 — resend countdown driven by the SERVER's OTP expiry.
 *
 * The OTP pages used to start a fixed 300-second timer on every mount, so a
 * page refresh made the user wait the full 5 minutes again. This hook asks the
 * backend how many seconds the current OTP is still valid and counts down to
 * that. It uses the server's `seconds_left` (not its timestamp) so a wrong
 * clock on the user's PC cannot shift the countdown.
 *
 * `fetchSecondsLeft` returns the server's remaining seconds (0 = can resend),
 * or null when the status could not be read.
 *
 * `storageKey` (optional): the deadline is also kept in sessionStorage, so if
 * the status call fails (old backend, network) a page refresh still resumes
 * the countdown instead of showing "Resend Code" again. The server stays the
 * source of truth whenever it answers.
 */
const readDeadline = (key?: string): number => {
  if (!key) return 0;
  try {
    return Number(sessionStorage.getItem(key)) || 0;
  } catch {
    return 0;
  }
};
const writeDeadline = (key: string | undefined, deadline: number) => {
  if (!key) return;
  try {
    if (deadline > Date.now()) sessionStorage.setItem(key, String(deadline));
    else sessionStorage.removeItem(key);
  } catch {
    /* storage unavailable */
  }
};

export function useOtpCountdown(
  fetchSecondsLeft: () => Promise<number | null>,
  enabled = true,
  storageKey?: string,
  /**
   * Used only when the server status is unavailable AND nothing is stored:
   * e.g. first arrival on the page against a backend without the status
   * endpoint. 0 (default) = show "Resend" straight away in that case.
   */
  fallbackSeconds = 0,
) {
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [loading, setLoading] = useState(enabled);
  const deadlineRef = useRef<number>(0);
  const fetchRef = useRef(fetchSecondsLeft);
  fetchRef.current = fetchSecondsLeft;
  const keyRef = useRef(storageKey);
  keyRef.current = storageKey;

  /** Count down from `seconds` (e.g. the value a resend or a 429 returned). */
  const startFrom = useCallback((seconds: number | null | undefined) => {
    const s = Math.max(0, Math.ceil(Number(seconds) || 0));
    deadlineRef.current = Date.now() + s * 1000;
    writeDeadline(keyRef.current, deadlineRef.current);
    setSecondsLeft(s);
  }, []);

  const fallbackRef = useRef(fallbackSeconds);
  fallbackRef.current = fallbackSeconds;

  // status unavailable → resume the locally remembered deadline, else fallback
  const resumeLocal = useCallback(() => {
    const stored = readDeadline(keyRef.current);
    if (stored > 0) {
      const left = Math.ceil((stored - Date.now()) / 1000);
      startFrom(left > 0 ? left : 0);
    } else {
      startFrom(fallbackRef.current);
    }
  }, [startFrom]);

  /** Re-read the remaining time from the server. */
  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const s = await fetchRef.current();
      if (s !== null && s !== undefined && Number.isFinite(Number(s))) {
        startFrom(s);
      } else {
        resumeLocal();
      }
    } catch {
      resumeLocal();
    } finally {
      setLoading(false);
    }
  }, [startFrom, resumeLocal]);

  // One status request per enable (StrictMode double-invokes effects in dev;
  // a stale response must not overwrite a newer countdown).
  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }
    let alive = true;
    (async () => {
      setLoading(true);
      try {
        const s = await fetchRef.current();
        if (!alive) return;
        if (s !== null && s !== undefined && Number.isFinite(Number(s))) startFrom(s);
        else resumeLocal();
      } catch {
        if (alive) resumeLocal();
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [enabled, startFrom, resumeLocal]);

  // Tick against the deadline (not "minus one per tick"), so a throttled
  // background tab still shows the right value when it comes back.
  useEffect(() => {
    if (secondsLeft <= 0) return;
    const id = setInterval(() => {
      const s = Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000));
      setSecondsLeft(s);
    }, 1000);
    return () => clearInterval(id);
  }, [secondsLeft > 0]); // eslint-disable-line react-hooks/exhaustive-deps

  return { secondsLeft, loading, startFrom, refresh };
}

/** 287 -> "4:47" */
export const formatCountdown = (seconds: number) => {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/** Pull `seconds_left` out of a 429 "still valid" error from resend-otp. */
export const secondsLeftFromError = (error: any): number | null => {
  const v =
    error?.seconds_left ??
    error?.response?.data?.seconds_left ??
    error?.response?.data?.message?.seconds_left;
  return v === undefined || v === null ? null : Number(v);
};
