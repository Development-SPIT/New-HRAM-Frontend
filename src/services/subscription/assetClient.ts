import axios from "axios";

// Prefix for HRMS API calls, e.g. "/hrms-api" (proxied by next.config.ts).
const HRMS_API_URL = (process.env.NEXT_PUBLIC_HRMS_API_URL || "").replace(/\/$/, "");

const assetclient = axios.create({
  // No baseURL on purpose: callers (e.g. AllAPIs.ts) already build the full
  // URL with NEXT_PUBLIC_HRMS_API_URL. The interceptor below adds the prefix
  // only for bare paths, so it is never applied twice.
  withCredentials: true, // send cookies if backend sets them
  headers: {
    "Content-Type": "application/json",
  },
});

// ── Request interceptor: add the API prefix exactly once ─────────────
assetclient.interceptors.request.use((config) => {
  const url = config.url || "";
  const isAbsolute = /^https?:\/\//i.test(url);
  const hasPrefix =
    !!HRMS_API_URL &&
    (url === HRMS_API_URL || url.startsWith(HRMS_API_URL + "/"));

  if (HRMS_API_URL && !isAbsolute && !hasPrefix) {
    config.url = HRMS_API_URL + (url.startsWith("/") ? "" : "/") + url;
  }
  return config;
});

export default assetclient