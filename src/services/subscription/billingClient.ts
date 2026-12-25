
import axios from "axios";




const BILLING_API_URL = process.env.NEXT_PUBLIC_BILLING_API_URL ;

/**
 * Turn on only when the running Billing backend supports HRMS. An older Billing
 * would register an HRMS sign-up as an Asset customer. Use the same value as
 * BILLING_HRMS_ENABLED in the HRMS backend.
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
