import { getBillingOrgId, getSystemUserId } from "@/app/(auth)/store/authStore";
// src/api/features.ts
import axios from "axios";
import { toast } from "sonner";
import assetclient from "@/services/subscription/assetClient";
import client from "@/services/subscription/billingClient";

// SUBSCRIPTION backend URLs
// LOCAL BACKEND url
const HRMS_API_URL = process.env.NEXT_PUBLIC_HRMS_API_URL;

/** HRMS in Billing's list of products. Without it Billing answers for Asset. */
export const HRMS_PRODUCT_ID = 2;

interface VerifyOTPResponse {
  statusCode: number;
  message: string;
  redirect?: string;
  error?: string;
}

export interface RegisterOrganizationPayload {
  firstName: string;
  lastName: string;
  companyName: string;
  businessEmail: string;
  phoneNumber?: string;
  industryId: number | string;
  industryName?: string;
  selectedPlanId?: number;
}

interface RegisterOrganizationResponse {
  statusCode: number;
  message?: string;
  data?: {
    organization_id: number;
    email_sent: boolean;
    email: string;
    userId: number;
    schema: string;
    subscriptionId: number;
  };
}

export interface ContactSalesPayload {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  company_name: string;
  job_title?: string;
  company_size_id?: number | null;
  industry_id?: number | null;
  budget_range_id?: number | null;
  implementation_timeline_id?: number | null;
  requirements?: string;
  message?: string;
  status?: string;
  is_active?: boolean;
  is_deleted?: boolean;
  plan_id?: number;
  org_id?: number;
}


interface OfflinePaymentResponse {
  success: boolean;
  message: string;
  data?: any;
}





export const fetchOrgSubscriptionDetails = async () => {
  try {
    // Call the Asset backend proxy: it adds the Billing internal key on the server.
    const apiUrl = `${HRMS_API_URL}/organizational-profile/billing-asset-org-subscription-details`;

    // 🔹 Get org_billing_id from localStorage
    const orgBillingId = (getBillingOrgId() != null ? String(getBillingOrgId()) : null);
    const userId = (getSystemUserId() != null ? String(getSystemUserId()) : null);
    if (!orgBillingId) {
      toast.error("Organization billing ID not found. Please login again.");
      return null;
    }

    const response = await axios.post(
      apiUrl,
      { userId: userId, orgId: parseInt(orgBillingId) },
      {
        withCredentials: true,
        headers: {},
      }
    );

    if (response?.data?.success) {
      const subscriptionData = response.data.data;
      return subscriptionData;
    } else {
      toast.error(response?.data?.message || "Failed to fetch subscription details.");
      return null;
    }
  } catch (error: any) {
    console.error("[ERROR]: fetchOrgSubscriptionDetails", error);
    toast.error(error?.message || "Error fetching subscription details.");
    return null;
  }
};

export const getPlanAllDetails = async (id: number) => {
  try {
    const response = await client.get(`/organizational-profile/plan-with-all-details/${id}`);
    return response?.data?.data; // API already wraps result in { success, message, data }
  } catch (error) {
    console.error("Error fetching plan details:", error);
    toast.error("Error fetching plan details.");
    return null;
  }
};

export const fetchAllPlanDetails = async () => {
  try {
    const response = await client.post("/organizational-profile/plans-with-features", {
      productId: HRMS_PRODUCT_ID,
    });
    return response?.data || { data: [], total: 0 };
  } catch (error) {
    toast.error("Error fetching features.");
    return { data: [], total: 0 };
  }
};

export const fetchPlansByProduct = async (productId: number = HRMS_PRODUCT_ID) => {
  try {
    const response = await client.post("/organizational-profile/plans-by-product", {
      productId, // send as JSON body
    });

    if (response.data.success) {
      return response.data.data || [];
    } else {
      toast.error(response.data.message || "Failed to fetch plans.");
      return [];
    }
  } catch (error: any) {
    toast.error(error.message || "Error fetching plans.");
    return [];
  }
};


export async function registerOrganization(
  payload: RegisterOrganizationPayload
): Promise<RegisterOrganizationResponse> {
  try {
    const response = await client.post(
      "/organization/create",
      { ...payload, productId: HRMS_PRODUCT_ID }
    );

    if (
      !response.data ||
      (response.data.statusCode &&
        response.data.statusCode >= 400)
    ) {
      throw new Error(
        response.data?.message ||
        "Failed to create organization"
      );
    }

    // Store Billing org id
    const billingOrgId =
      response.data?.data?.organizationId;

    if (billingOrgId) {
      localStorage.setItem(
        "billingOrgId",
        billingOrgId.toString()
      );
    }

    // Billing creates the HRMS registration itself.
    return response.data;

  } catch (error: any) {
    console.error(
      "Error creating organization:",
      error
    );

    throw new Error(
      error.response?.data?.message ||
      error.message ||
      "Organization creation failed"
    );
  }
}

export const verifyOTP = async (
  otpCode: string,
  userId: number
): Promise<VerifyOTPResponse> => {
  try {
    const response = await client.post(
      "/organization/verify-otp",
      {
        otp: otpCode,
        user_id: userId,
      }
    );

    return response.data;

  } catch (error: any) {
    const data = error.response?.data;

    if (data?.statusCode === 200) {
      return data;
    }

    throw new Error(
      data?.message || "OTP verification failed."
    );
  }
};

export const sendOfflinePaymentRequest = async (
  userId: string | number
): Promise<OfflinePaymentResponse> => {
  try {
    const response = await client.post("/organizational-profile/payment-request", {
      user_id: userId,
      productId: HRMS_PRODUCT_ID,
    });
    return response.data; // always return backend payload
  } catch (error: any) {
    const data = error.response?.data;
    if (data?.success) {
      // treat as success if backend returned success=true
      return data;
    }
    throw new Error(data?.message || "Offline payment request failed.");
  }
};

export const fetchPaymentModes = async () => {
  try {
    const response = await client.get("/organizational-profile/payment-modes");
    return response.data; // return backend payload
  } catch (error: any) {
    const data = error.response?.data;
    if (data?.success) {
      return data; // treat as success if backend returned success=true
    }
    throw new Error(data?.message || "Failed to fetch payment modes.");
  }
};





export const resendOTP = async (
  userId: number | string,
  requiredFor: string = "2Auth OTP Resend",
): Promise<any> => {
  try {
    const response = await client.post("/organization/resend-otp", {
      userId: Number(userId),
      required_for: requiredFor,
    });

    return response.data;
  } catch (error: any) {
    // keep seconds_left from a 429 "current OTP still valid" (NA-2852)
    throw Object.assign(
      new Error(error.response?.data?.message || "OTP resend failed."),
      { seconds_left: error.response?.data?.seconds_left ?? null },
    );
  }
};

/** NA-2852: seconds the registration OTP is still valid (0 = can resend). */
export const getOtpSecondsLeft = async (userId: number | string): Promise<number | null> => {
  try {
    const response = await client.post("/organization/otp-status", {
      userId: Number(userId),
    });
    return Number(response.data?.seconds_left ?? 0);
  } catch {
    return null;
  }
};





export const fetchOrgLimitations = async () => {
  try {
    const apiUrl = `${HRMS_API_URL}/organizational-profile/billing-asset-org-limitations`;

    const response = await axios.post(
      apiUrl,
      {},
      {
        withCredentials: true,
        headers: {},
      }
    );

    if (response?.data?.success) {
      const limitationData = response.data.data;
      return limitationData;
    } else {
      toast.error(response?.data?.message || "Failed to fetch organization limitations.");
      return null;
    }
  } catch (error: any) {
    console.error("[ERROR]: fetchOrgLimitations", error);
    toast.error(error?.message || "Error fetching organization limitations.");
    return null;
  }
};




export const fetchRestrictions = async () => {
  try {
    // Call the Asset backend proxy: it adds the Billing internal key on the server.
    const apiUrl = `${HRMS_API_URL}/organizational-profile/billing-asset-restrictions`;

    // 🔹 Get org_billing_id from localStorage
    const orgBillingId = (getBillingOrgId() != null ? String(getBillingOrgId()) : null);
    const userId = (getSystemUserId() != null ? String(getSystemUserId()) : null);

    if (!orgBillingId) {
      toast.error("Organization billing ID not found. Please login again.");
      return null;
    }

    const response = await axios.post(
      apiUrl,
      { userId: userId, orgId: parseInt(orgBillingId) },
      {
        withCredentials: true,
        headers: {},
      }
    );

    if (response?.data?.success) {
      const limitationData = response.data.data;
      return limitationData;
    } else {
      toast.error(response?.data?.message || "Failed to fetch organization limitations.");
      return null;
    }
  } catch (error: any) {
    console.error("[ERROR]: fetchOrgLimitations", error);
    toast.error(error?.message || "Error fetching organization limitations.");
    return null;
  }
};

export const sendEnquiryMail = async (
  payload: ContactSalesPayload
): Promise<{ success: boolean; message: string; data?: any }> => {
  try {
    const response = await client.post(
      "/organizational-profile/send-enquiry-mail",
      payload
    );

    return {
      success: response.data?.success ?? true,
      message: response.data?.message || "Enquiry mail sent successfully",
      data: response.data?.data,
    };
  } catch (error: any) {
    console.error("❌ Error sending enquiry mail:", error);

    return {
      success: false,
      message:
        error.response?.data?.message ||
        "Something went wrong while sending the enquiry mail.",
    };
  }
};

export const markNotificationAsRead = async (
  ids: number | number[]
): Promise<{ success: boolean; message: string; data?: any }> => {
  try {
    const response = await assetclient.post(
      `/organizational-profile/mark-read`,
      { ids }, // ✅ correct
      {
        withCredentials: true,
        headers: {},
      }
    );

    if (!response.data?.success) {
      return { success: false, message: "Failed to mark as read" };
    }

    return {
      success: true,
      message: "Notification marked as read successfully",
      data: response.data,
    };
  } catch (error: any) {
    console.error("❌ Error marking notification as read:", error);

    return {
      success: false,
      message:
        error.response?.data?.message ||
        "Something went wrong while marking the notification as read.",
    };
  }
};

export const clearAllNotifications = async (): Promise<{
  success: boolean;
  message: string;
  data?: any;
}> => {
  try {
    const response = await assetclient.post(
      `/organizational-profile/clear-all`,
      {},
      {
        withCredentials: true, // ✅ important
        headers: {},
      }
    );

    if (!response.data?.success) {
      return { success: false, message: "Failed to clear notifications" };
    }

    return {
      success: true,
      message: "Notifications cleared successfully",
      data: response.data,
    };
  } catch (error: any) {
    console.error("❌ Error clearing notifications:", error);

    return {
      success: false,
      message:
        error.response?.data?.message ||
        "Something went wrong while clearing notifications.",
    };
  }
};

export const getOrganizationDetails = async () => {
  try {
    const response = await client.get('/organizational-profile/organization-details');
    return response?.data?.data;
  } catch (error) {
    console.error('Error fetching organization details:', error);
    toast.error('Error fetching organization details.');
    return null;
  }
};
