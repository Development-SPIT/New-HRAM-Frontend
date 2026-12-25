import client from "@/services/subscription/billingClient";
import { HRMS_PRODUCT_ID } from "@/services/subscription/subscriptionApi";
import { toast } from "sonner";

// src/api/features.ts

export const submitPaymentDetails = async (payload: any) => {
  try {
    const response = await client.post("/organizational-profile/create-payment", payload);
    return response?.data;
  } catch (error: any) {
    console.error("Error submitting payment:", error);
    toast.error(error?.response?.data?.message || "Failed to process payment.");
    return null;
  }
};

interface OfflinePaymentResponse {
  success: boolean;
  message: string;
  data?: any;
}

export const sendOfflinePaymentRequest = async (
  userId: string | number
): Promise<OfflinePaymentResponse> => {
  try {
    const response = await client.post("/subscriptions/payment-request", {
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
