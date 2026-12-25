import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const sendOtp = async (email: string) => {
  try {
    const response = await axios.post(`${API_URL}/auth/forgot-password`, { email });
    return response.data;
  } catch (error: any) {
    throw error.response?.data?.message || "An error occurred while sending the OTP.";
  }
};

/** Returns `{ status, message, resetToken }` — the token opens the Set Password page. */
export const verifyOtp = async (otpCode: string, email: string) => {
  try {
    const response = await axios.post(`${API_URL}/auth/verify-forgotpassword-otp`, {
      otp: otpCode,
      email,
    });
    return response.data;
  } catch (error: any) {
    throw error.response?.data?.message || "An error occurred during OTP verification.";
  }
};
/**
 * Sets a new password with the signed link token (e-mail link or the token
 * returned after OTP verification). Does NOT sign anybody in and does not
 * touch the session this browser may hold — the user signs in afterwards.
 */
export const resetPassword = async (newPassword: string, token: string) => {
  try {
    const response = await axios.post(
      `${API_URL}/auth/reset-password`,
      { newPassword, token },
      { withCredentials: true }
    );
    try {
      localStorage.removeItem("fp_email");
      localStorage.removeItem("fp_userId");
    } catch {
      /* ignore */
    }
    return response.data;
  } catch (error: any) {
    throw error.response?.data?.message || "Failed to reset password. Please try again.";
  }
};

