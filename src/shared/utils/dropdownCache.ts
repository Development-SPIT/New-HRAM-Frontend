"use client";

/**
 * Shared client-side dropdown cache.
 * -------------------------------------------------------------------------
 * Fixes the recurring dropdown problems (double loading, "needs 2-3 refreshes",
 * slow first paint) by giving every dropdown/options fetch one small, shared
 * layer that provides:
 *
 *   1. In-flight de-duplication — if the same dropdown is requested by several
 *      components in the same tick (e.g. a customize view firing
 *      every filter at once), only ONE network request goes out; the rest await
 *      the same promise.
 *   2. Short-lived TTL cache — repeated opens within the TTL window reuse the
 *      last result instead of re-hitting the API on every mount/refresh.
 *   3. Explicit invalidation — after a create/update/delete the caller invokes
 *      invalidateDropdown('<entity>') so the next read re-fetches fresh data.
 *      (The backend also version-bumps its own cache, so the server returns
 *      fresh rows immediately; this keeps the client in sync too.)
 *
 * It is intentionally framework-agnostic: existing fetch functions keep their
 * exact signatures and just route their body through `cachedDropdown(...)`, so
 * no consumer/component needs to change.
 */

type Entry<T> = { data: T; expires: number };

const store = new Map<string, Entry<unknown>>();
const inflight = new Map<string, Promise<unknown>>();

/** Default freshness window. Bounded so real changes surface quickly. */
export const DROPDOWN_TTL_MS = 5 * 60 * 1000; // 5 minutes

const nowMs = () => Date.now();

/** Should this value be cached? Never pin empty/failed fallbacks. */
function isCacheable(data: unknown): boolean {
  if (data === null || data === undefined) return false;
  if (Array.isArray(data)) return data.length > 0;
  return true;
}

/**
 * Read-through cache for a dropdown fetch.
 *
 * @param key     stable cache key. Convention: `"<entity>"` or
 *                `"<entity>:<paramSignature>"` (e.g. `"branch:search=pune"`).
 *                Keys sharing the `"<entity>"` prefix are cleared together by
 *                invalidateDropdown('<entity>').
 * @param fetcher the original fetch (kept verbatim inside the caller).
 * @param ttl     optional TTL override in ms.
 */
export async function cachedDropdown<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttl: number = DROPDOWN_TTL_MS,
): Promise<T> {
  const hit = store.get(key);
  if (hit && hit.expires > nowMs()) {
    return hit.data as T;
  }

  const pending = inflight.get(key);
  if (pending) {
    return pending as Promise<T>;
  }

  const p = (async () => {
    const data = await fetcher();
    if (isCacheable(data)) {
      store.set(key, { data, expires: nowMs() + ttl });
    }
    return data;
  })().finally(() => {
    inflight.delete(key);
  });

  inflight.set(key, p);
  return p as Promise<T>;
}

/**
 * Invalidate all cached variants of an entity (e.g. every `branch:*` key)
 * plus any in-flight request for it. Call after a successful mutation.
 */
export function invalidateDropdown(entity: string): void {
  const prefix = `${entity}:`;
  for (const k of Array.from(store.keys())) {
    if (k === entity || k.startsWith(prefix)) store.delete(k);
  }
  for (const k of Array.from(inflight.keys())) {
    if (k === entity || k.startsWith(prefix)) inflight.delete(k);
  }
}

/** Invalidate several entities at once. */
export function invalidateDropdowns(entities: string[]): void {
  entities.forEach(invalidateDropdown);
}

/**
 * Canonical entity keys — mirror the backend DROPDOWN constants so the two
 * sides stay in lockstep. Use these instead of raw strings.
 */
export const DROPDOWN_KEYS = {
  BRANCH: "branch",
  DEPARTMENT: "department",
  DESIGNATION: "designation",
  USER: "user",
  ROLE: "role",
} as const;

