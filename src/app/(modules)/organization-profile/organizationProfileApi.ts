import axios from "axios";
import { toast } from "sonner";

export const fetchContactInfo = async () => {
  try {
    const path = `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/fetchOrganizationProfile`;

    const response = await axios.get(path, {
      withCredentials: true,
      headers: {},
    });

    const { status, data } = response;

    if (status === 200 && data?.status === "success") {
      return data.data; // ✅ <- actual organization profile object
    } else {
      toast.error(data?.message || "Failed to fetch organizational profile data.");
      return null;
    }
  } catch (error: any) {
    const errorMessage =
      error.response?.data?.message ||
      "An unexpected error occurred while fetching contact information.";
    console.error("FetchContactInfo Error:", error);
    toast.error(errorMessage);
    return null;
  }
};

export const updateContactInfo = async (updatedFormData: any) => {
  
  
  const path =
    process.env.NEXT_PUBLIC_API_URL +
    "/organizational-profile/updateOrganizationalProfile";

  try {
    const response = await axios.post(path, updatedFormData, {
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
      },
    });

    return response.data; // ✅ only return, no toast
  } catch (error: any) {
    // Standardize error message
    throw new Error(
      error.response?.data?.message ||
      error.message ||
      "Failed to update contact information."
    );
  }
};

export const fetchCounts = async () => {
  try {
    const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/fetchCount`;
    const response = await axios.get(apiUrl, {
      withCredentials: true,
      headers: {},
    });

    if (response) {
      const fetchedCounts = response?.data?.data;
      return fetchedCounts;
    } else {
      toast.error("Failed to fetch designation data.");
    }
  } catch (error) {
    toast.error("Error fetching designation data.");
  }
};
