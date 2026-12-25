// restrictionCache.ts
type RestrictionResult = {
  allowed: boolean;
  lastFetched: number;
};

const getKey = (featureId: number) => `restriction_${featureId}`;

export const getCachedRestriction = (
  featureId: number,
): RestrictionResult | null => {
  if (typeof window === "undefined") return null; // SSR safety

  try {
    const raw = localStorage.getItem(getKey(featureId));
    if (!raw) return null;

    return JSON.parse(raw) as RestrictionResult;
  } catch {
    return null;
  }
};

export const setCachedRestriction = (featureId: number, allowed: boolean) => {
  if (typeof window === "undefined") return;

  const data: RestrictionResult = {
    allowed,
    lastFetched: Date.now(),
  };

  localStorage.setItem(getKey(featureId), JSON.stringify(data));
};

export const clearRestrictionCache = (featureId: number) => {
  if (typeof window === "undefined") return;

  localStorage.removeItem(getKey(featureId));
};

export const pendingRequests = new Map<number, Promise<boolean>>();
