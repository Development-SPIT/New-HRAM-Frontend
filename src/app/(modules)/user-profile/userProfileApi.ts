import api from "@/app/(common)/api-intercepter";

export const updateThemePreferences = async (payload: any) => {

  try {
    const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/update-theme-preferences`;

    const response = await api.post(apiUrl, payload, {
      withCredentials: true,
      headers: {},
    });

    return response.data.data || response.data;
  } catch (error: any) {
    console.error("Update theme preferences error:", error);

    throw (
      error.response?.data || {
        message: "Failed to update theme preferences",
      }
    );
  }
};

