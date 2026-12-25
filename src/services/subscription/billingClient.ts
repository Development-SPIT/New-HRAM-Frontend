
import axios from "axios";




const BILLING_API_URL = process.env.NEXT_PUBLIC_BILLING_API_URL ;

/**
 * Billing still treats every caller as Norbik Asset: a sign-up from HRMS would
 * create an Asset customer. Keep this off until Billing can tell the two
 * products apart (same switch as BILLING_HRMS_ENABLED in the backend).
 */
export const isBillingReadyForHrms = process.env.NEXT_PUBLIC_BILLING_HRMS_ENABLED === "true";

const client = axios.create({
  baseURL: BILLING_API_URL,
  withCredentials: true, // send cookies if backend sets them
  headers: {
    "Content-Type": "application/json",
  },
});

client.interceptors.request.use((config) => {
  if (!isBillingReadyForHrms) {
    return Promise.reject(new Error("Billing is not connected to Norbik HRMS yet."));
  }
  return config;
});

export default client;
