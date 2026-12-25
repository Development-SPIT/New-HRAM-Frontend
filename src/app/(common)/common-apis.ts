import api from "./api-intercepter";

export const updateFavoritesToLoginUser = async (favorites: any[]) => {
    try {
        const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/add-sidebar-favourite-to-login-user`;

        const response = await api.post(
            apiUrl,
            { favorites }, // send payload in body
            {
                withCredentials: true,
                headers: {},
            }
        );

        return response.data;
    } catch (error) {
        console.error("Error updating favorites:", error);
        throw error;
    }
};
