import axios from "axios";
import { toast } from "sonner";

const API_URL = process.env.NEXT_PUBLIC_HRMS_API_URL;




export const checkRestrictions = async (featureId: number) => {
  try {
    const apiUrl = `${API_URL}/organizational-profile/check-restrictions`;

    const response = await axios.post(
      apiUrl,
      { featureId },
      {
        withCredentials: true,
        headers: {},
      },
    );


    if (response.data?.success) {
      return response.data.data;
    }

    toast.error(response.data?.message || "Failed to fetch restriction.");
    return null;
  } catch (error: any) {
    console.error("[ERROR]: checkRestrictions", error);

    toast.error(
      error?.response?.data?.message || "Error fetching restriction.",
    );

    return null;
  }
};

/**
 * Identity used by the bell-notification socket: tenant user id plus the
 * organisation id (tenant user ids repeat across organisations).
 */
export const getTenantNotificationIdentity = async (): Promise<{
  userId: number;
  organizationId: number | null;
} | null> => {
  try {
    const apiUrl = `${API_URL}/organizational-profile/tenant-user-id`;

    const response = await axios.get(apiUrl, {
      withCredentials: true,
      headers: {},
    });

    const userId = Number(response.data?.tenantUserId);
    if (!userId || Number.isNaN(userId)) return null;

    const orgRaw = response.data?.organizationId;
    const organizationId =
      orgRaw === undefined || orgRaw === null || Number.isNaN(Number(orgRaw))
        ? null
        : Number(orgRaw);

    return { userId, organizationId };
  } catch {
    // Not signed in (e.g. on the sign-in page) — caller retries on navigation.
    return null;
  }
};

