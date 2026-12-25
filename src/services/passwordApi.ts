
import axios from "axios";
import { toast } from "sonner";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface SetNewPasswordPayload {
  userId?: number;
  currentPassword?: string;
  oldPassword?: string;
  newPassword: string;
  confirmPassword?: string;
}

interface SetNewPasswordResponse {
  status: number;
  message: string;
  jwt_token:string;
  jwt_refresh_token:string;
  organization_schema_name:string;
  organization_id: string;
  user_id:string;
  role_id:string;
  main_user_id:string;
  permissions:string;
  data?: any;
}

/**
 * Validates a signed password link token.
 * Returns the e-mail of the account the link is for, so the page can show it
 * (and warn when a different user is signed in on this browser).
 */
export const validateResetLink = async (
  token: string
): Promise<{ valid: boolean; message?: string; email?: string }> => {
  try {
    const response = await axios.get(`${API_URL}/auth/validate-reset-link`, {
      params: { token },
    });
    if (response.status === 200 && response.data?.valid) {
      return { valid: true, email: response.data?.email };
    }
    return { valid: false, message: response.data?.message || "Invalid or expired link" };
  } catch (error: any) {
    return {
      valid: false,
      message:
        error.response?.data?.message ||
        "Failed to validate the link. Please try again.",
    };
  }
};

/**
 * Signed-in user changes their own (temporary / forced) password.
 * The account comes from the session cookies; `userId` is ignored by the
 * server and kept in the signature only for existing callers.
 */
export const setNewPassword = async ({
  currentPassword,
  oldPassword,
  newPassword,
}: SetNewPasswordPayload): Promise<SetNewPasswordResponse> => {
  try {
    const effectiveCurrentPassword = currentPassword || oldPassword || "";
    const response = await axios.post(
      `${API_URL}/auth/change-password`,
      { currentPassword: effectiveCurrentPassword, newPassword },
      // Sent explicitly: auth pages live outside (modules)/layout, where the
      // global axios defaults (lib/axiosConfig) were never installed.
      { withCredentials: true, headers: {} }
    );
    return response.data;
  } catch (error: any) {
    if (error.response?.data?.message) {
      toast.error(error.response.data.message);
    }
    throw new Error("Failed to set new password.");
  }
};
