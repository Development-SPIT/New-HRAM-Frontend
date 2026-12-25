import { performLogout } from "@/app/(auth)/api/session";
import axios from "axios";
import {
  getTabSessionFingerprint,
  handleSessionChanged,
  SESSION_FP_HEADER,
} from "./sessionSync";

const HRMS_API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_HRMS_API_URL ||
  ""
).replace(/\/+$/, "");

/** Only the HRMS backend knows about the session fingerprint header. */
function isHrmsApiRequest(url?: string, baseURL?: string): boolean {
  if (!HRMS_API_URL) return false;
  const full = url && /^https?:\/\//i.test(url) ? url : `${baseURL ?? ""}${url ?? ""}`;
  return full.startsWith(HRMS_API_URL);
}

let initialized = false;

// A session can only be torn down once. Without this guard, several in-flight
// requests failing at the same moment each fire their own logout.
let loggingOut = false;

// axiosConfig.ts
export const setupAxios = () => {
  if (initialized) return;
  initialized = true;

  // Required for the HttpOnly auth cookies to travel with every request — the
  // frontend cannot read them, so this is the only way they reach the API.
  axios.defaults.withCredentials = true;

  // Pin every HRMS API call to the session this tab is displaying. If another
  // tab has since signed in as someone else, the backend answers 409
  // sessionChanged instead of silently acting as that other user.
  axios.interceptors.request.use((config) => {
    const fp = getTabSessionFingerprint();
    if (fp && isHrmsApiRequest(config.url, config.baseURL)) {
      config.headers = config.headers ?? ({} as any);
      (config.headers as any)[SESSION_FP_HEADER] = fp;
    }
    return config;
  });

  axios.interceptors.response.use(
    (response) => {
      if (response.data?.sessionExpired) {
        handleSessionExpired(response.data.redirectUrl);
      }
      return response;
    },
    (error) => {
      // Request cancellation is a normal control-flow signal here (the list
      // views abort the previous fetch whenever a newer one starts). It has no
      // response, so the log below printed "status: undefined data: undefined"
      // on every keystroke. Pass it straight through untouched.
      if (
        axios.isCancel?.(error) ||
        error?.name === "CanceledError" ||
        error?.name === "AbortError" ||
        error?.code === "ERR_CANCELED"
      ) {
        return Promise.reject(error);
      }
      if (process.env.NODE_ENV !== "production") {
        console.log(
          "axios interceptor error. status:",
          error.response?.status,
          "data:",
          error.response?.data,
        );
      }
      const data = error.response?.data;
      if (error.response?.status === 409 && data?.sessionChanged) {
        handleSessionChanged();
        return Promise.reject(error);
      }
      if (error.response?.status === 401 && data?.sessionExpired) {
        handleSessionExpired(data.redirectUrl);
      }
      return Promise.reject(error);
    },
  );
};

/**
 * Ends the session properly.
 *
 * The previous implementation called `Cookies.remove("jwtToken")` and friends.
 * Those cookies are HttpOnly, so JavaScript cannot delete them: the browser
 * ignored every one of those calls and the user stayed authenticated on the
 * backend while the UI pretended otherwise. Only the server can clear them,
 * which is what `performLogout` -> POST /auth/logout does.
 */
function handleSessionExpired(redirectUrl?: string) {
  if (loggingOut) return;

  // Already on the sign-in page — nothing to tear down, and redirecting loops.
  if (
    typeof window !== "undefined" &&
    window.location.pathname.includes("/sign-in")
  ) {
    return;
  }

  loggingOut = true;
  void performLogout(redirectUrl || "/sign-in");
}

// ✅ Run immediately when this module is first imported — not tied to any
// component lifecycle, so it's guaranteed to execute before any component
// mounts or fires a request.
if (typeof window !== "undefined") {
  setupAxios();
}
