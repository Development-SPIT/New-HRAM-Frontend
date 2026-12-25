import { performLogout } from "@/app/(auth)/api/session";
import axios from "axios";

// Send the HttpOnly auth cookies with every request. The frontend never reads
// them — it asks /auth/me who the user is.
axios.defaults.withCredentials = true;

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true,
  headers: {},
});

declare module "axios" {
  interface AxiosRequestConfig {
    /** Retries on network / gateway errors before the caller sees the failure (default 5). */
    maxRetries?: number;
  }
}

// Only one teardown per session, no matter how many requests fail at once.
let loggingOut = false;

// ── Response interceptor ──────────────────────────────────────────────
api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const status = error.response?.status;
    const data   = error.response?.data;
    const config = error.config;

    // ── Session expired / force logout ───────────────────────────────
    if (status === 401 && data?.sessionExpired) {
        // ✅ Don't redirect if already on sign-in — breaks the loop
        if (window.location.pathname.includes("/sign-in")) {
          return Promise.reject(error);
        }

        // The auth cookies are HttpOnly, so `Cookies.remove(...)` here was a
        // no-op that left the backend session alive. Ask the server to end it.
        if (!loggingOut) {
          loggingOut = true;
          void performLogout(data?.redirectUrl || "/sign-in");
        }
        return Promise.resolve(null);
    }

    // ── Retry on network / gateway errors ────────────────────────────
    const shouldRetry =
      !error.response || [502, 503, 504].includes(status);

    if (shouldRetry) {
      config.__retryCount = config.__retryCount || 0;

      if (config.__retryCount < (config.maxRetries ?? 5)) {
        config.__retryCount += 1;
        const delay = config.__retryCount * 2000;

        console.warn(
          `Backend not ready — retrying ${config.url} ` +
          `(attempt ${config.__retryCount}) in ${delay / 1000}s`
        );

        await new Promise((r) => setTimeout(r, delay));
        return api(config);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
