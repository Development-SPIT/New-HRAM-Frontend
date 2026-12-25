// services/otpService.ts
import axios from "axios";


const API_URL = process.env.NEXT_PUBLIC_API_URL;


export const resendOTP = async (userId: number | string, requiredFor = "2Auth OTP Resend"): Promise<any> => {
  try {
    const response = await axios.post(`${API_URL}/organization/resend-otp`, {
      userId: Number(userId),
      required_for: requiredFor,
    });

    return response.data;
  } catch (error: any) {
    // keep seconds_left from a 429 "current OTP still valid" so the page can
    // show the server's remaining time (NA-2852)
    throw Object.assign(
      new Error(error.response?.data?.message || "OTP resend failed."),
      { seconds_left: error.response?.data?.seconds_left ?? null },
    );
  }
};

/** NA-2852: seconds the user's current OTP is still valid (0 = can resend). */
export const getOtpSecondsLeft = async (userId: number | string): Promise<number | null> => {
  try {
    const response = await axios.post(`${API_URL}/organization/otp-status`, {
      userId: Number(userId),
    });
    return Number(response.data?.seconds_left ?? 0);
  } catch {
    return null;
  }
};

/**
 * Second step of a two-step login. The backend issues the session cookies
 * only after this succeeds (the HttpOnly `otp_pending` cookie from the
 * password step proves which login is being completed).
 */
export const verifyLoginOtp = async (
  otpCode: string
): Promise<{ status: number; message: string; session_fingerprint?: string }> => {
  try {
    const response = await axios.post(
      `${API_URL}/auth/verify-login-otp`,
      { otp: otpCode },
      { withCredentials: true, headers: {} }
    );
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "OTP verification failed.");
  }
};

/** Profile of the user who still has to enter the login OTP. */
export const fetchOtpPendingProfile = () => {
  // This runs before the authenticated session exists. Keep it off the
  // shared Axios client so its session-expired interceptor cannot end
  // the OTP-pending login and redirect to sign-in.
  const profileClient = axios.create({ withCredentials: true });
  return profileClient.get(`${API_URL}/auth/fetch-profile`, {
    withCredentials: true, // Send cookies
    headers: {},
  });
};
