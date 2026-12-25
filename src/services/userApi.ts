import api from "@/app/(common)/api-intercepter";
import axios from "axios";
import { toast } from "sonner";
import { cachedDropdown, invalidateDropdown, DROPDOWN_KEYS } from "@/shared/utils/dropdownCache";
import { downloadFile, getDownloadFileName } from "@/shared/utils/downloadFile";

export const getUserById = async (user_id: number | string) => {
  try {
    const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/fetch-single-user-data`;

    const response = await api.post(
      apiUrl,
      { user_id },
      {
        withCredentials: true,
        headers: {},
      }
    );

    const data = response.data.data;

    // Normalize branches just in case
    const formattedData = {
      ...data,
      branch: data?.branch ?? [],
    };

    return formattedData;
  } catch (error: any) {
    console.error("Fetch User Error:", error);
    throw error.response?.data || { message: "Failed to fetch User" };
  }
};



// Empty meta matching the backend `buildListMeta` shape (keyset core).
const EMPTY_USER_META = {
  total: 0,
  totalPages: 1,
  currentPage: 1,
  limit: 10,
  count: 0,
  hasNextPage: false,
  hasPrevPage: false,
  startCursor: null,
  endCursor: null,
  nextCursor: null,
  prevCursor: null,
};

export const getAllUsers2 = async (dto: any) => {
  const path = `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/get-all-orgnization-users`;

  try {
    const response = await api.post(path, dto);

    const apiRes = response.data;

    if (!apiRes?.data) {
      toast.error(apiRes?.message || "No users found");
      return { list: [], meta: { ...EMPTY_USER_META } };
    }

    // Pass the server meta straight through — it already matches ServerMeta.
    return {
      list: apiRes.data || [],
      meta: { ...EMPTY_USER_META, ...(apiRes.meta || {}) },
    };
  } catch (error: any) {
    console.error("Error fetching users:", error);

    if (axios.isAxiosError(error)) {
      if (error.response) {
        toast.error(
          error.response.data?.message || "Failed to fetch users"
        );
      } else if (error.request) {
        toast.error("No response from server");
      } else {
        toast.error(error.message);
      }
    } else {
      toast.error("Unknown error occurred");
    }

    return { list: [], meta: { ...EMPTY_USER_META } };
  }
};

// reinvite api
export const reinviteUser = async (userLoginId: number) => {

  const path = `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/reinvite-user`;

  try {
    const response = await axios.post(
      path,
      {
        userLoginId, // ✅ send in BODY
      },
      {
        withCredentials: true,
        headers: {},
      },
    );

    const { message } = response.data;

    return {
      success: true,
      message,
    };
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      toast.error(error.response?.data?.message || error.message);
    } else {
      toast.error("Unknown error occurred");
    }

    return {
      success: false,
      message: "Failed to re-invite user",
    };
  }
};



export const createUsers = async (payload: any) => {

  // 🔥 Convert boolean → number ONLY here
  const fixedPayload = {
    ...payload,
    is_department_head: payload.is_department_head ? 1 : 0,
  };


  try {
    const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/insert-new-user`;
    const response = await api.post(apiUrl, fixedPayload, {
      withCredentials: true,
      headers: {},
    });

    invalidateDropdown(DROPDOWN_KEYS.USER);
    return response.data;
  } catch (error: any) {
    console.error("Create Users Error:", error);
    throw error.response?.data || { message: "Failed to create Users" };
  }
};



export const updateUsers = async (payload: any, userId: string | number) => {

  const fixedPayload = {
    ...payload,
    is_department_head: payload.is_department_head ? 1 : 0,
    userId: userId,
  };


  try {
    const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/update-user-management-data`;

    const response = await api.post(apiUrl, fixedPayload, {
      withCredentials: true,
      headers: {},
    });

    invalidateDropdown(DROPDOWN_KEYS.USER);
    return response.data;
  } catch (error: any) {
    console.error("Update user Error:", error);
    throw error.response?.data || { message: "Failed to update user" };
  }
};



export const activateUsers = async (
  userIdsOrPayload: number[] | Record<string, any>
) => {
  const isArray = Array.isArray(userIdsOrPayload);
  if (isArray && userIdsOrPayload.length === 0) {
    throw new Error("userIds must be a non-empty array");
  }

  try {
    const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/activate-users`;

    const response = await api.post(
      apiUrl,
      isArray ? { userIds: userIdsOrPayload } : userIdsOrPayload,
      {
        withCredentials: true,
        headers: {},
      }
    );

    invalidateDropdown(DROPDOWN_KEYS.USER);
    return response.data;
  } catch (error: any) {
    console.error("Activate users Error:", error);
    throw error.response?.data || { message: "Failed to activate users" };
  }

}


export const deactivateUsers = async (
  userIdsOrPayload: number[] | Record<string, any>
) => {
  const isArray = Array.isArray(userIdsOrPayload);
  if (isArray && userIdsOrPayload.length === 0) {
    throw new Error("userIds must be a non-empty array");
  }

  try {
    const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/deactivate-users`;

    const response = await api.post(
      apiUrl,
      isArray ? { userIds: userIdsOrPayload } : userIdsOrPayload,
      {
        withCredentials: true,
        headers: {},
      }
    );

    invalidateDropdown(DROPDOWN_KEYS.USER);
    return response.data;
  } catch (error: any) {
    console.error("Deactivate users Error:", error);
    throw error.response?.data || { message: "Failed to deactivate users" };
  }


}

export const deleteUsers = async (
  userIdsOrPayload: number[] | Record<string, any>
) => {
  const isArray = Array.isArray(userIdsOrPayload);

  try {
    const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/delete-user-management-data`;

    const response = await api.post(
      apiUrl,
      isArray ? { userIds: userIdsOrPayload } : userIdsOrPayload,
      {
        withCredentials: true,
        headers: {},
      }
    );

    invalidateDropdown(DROPDOWN_KEYS.USER);
    return response.data; // return the API response for caller use
  } catch (error: any) {
    console.error("Delete user error:", error);
    throw error?.response?.data || { message: "Failed to delete users" };
  }

}


// old
export const usersExport = async (dto: any) => {
  try {
    const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/export-users-excel`;

    // Send ListViewDto directly to backend
    const response = await api.post(apiUrl, dto, {
      responseType: 'blob',
      withCredentials: true,
      headers: {},
    });

    // Create download link
    downloadFile(new Blob([response.data]), getDownloadFileName(response, "users.xlsx"));

    toast.success("Users exported successfully!");
  } catch (error) {
    toast.error("Failed to export users");
    throw error;
  }
};


export const generateUserUploadTemplate = async (type: 'invite' | 'create' = 'invite') => {
  try {
    const isCreate = type === 'create';
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/download-user-excle-import-template?type=${type}`,
      {
        responseType: 'arraybuffer',
        withCredentials: true,
        headers: {},
      }
    );

    const blob = new Blob([response.data], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });

    downloadFile(blob, isCreate ? 'user_create_template.xlsx' : 'user_invite_template.xlsx');
    toast.success('Template downloaded successfully!');
  } catch (error) {
    console.error('Error downloading the user template:', error);
  }
};



export const userPasswordReset = async (userIds: number[], usersList?: any[]) => {
  try {
    const processedEmails: string[] = [];

    for (const userId of userIds) {
      try {
        await api.post(
          `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/reset-password-by-admin`,
          null,
          {
            params: { userId },
            withCredentials: true,
            headers: {},

          }
        );

        // Collect email for toast message if usersList provided
        if (usersList) {
          const user = usersList.find((u) => u.user_id === userId);
          if (user?.users_business_email) {
            processedEmails.push(user.users_business_email);
          }
        }
      } catch (err) {
        console.error(`❌ Failed to reset password for userId: ${userId}`, err);
        toast.error(`Failed to reset password for user ID: ${userId}`);
      }
    }

    // Final toast summary
    if (processedEmails.length > 0) {
      toast.success(`Reset email sent to: ${processedEmails.join(", ")}`);
    } else {
      toast.success("Password reset requests processed.");
    }
  } catch (error) {
    console.error("Reset error:", error);
    toast.error("Failed to process reset password requests");
  }
};


export interface UserOption {
  value: any;
  label: any;
  is_active: any;
}
// Store dropdown options globally
export let userDropdownOptions: UserOption[] = [];

export const fetchUserDropdownOptions = async (): Promise<UserOption[]> => {
  const options = await cachedDropdown(DROPDOWN_KEYS.USER, async () => {
    try {
      const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/users-for-dropdown-of-filter`;

      const response = await axios.get(apiUrl, {
        withCredentials: true,
        headers: {},
      });

      if (response?.data?.data) {
        const fetchedUsers = response.data.data;

        return fetchedUsers.map((item: any) => ({
          value: item.value,
          label: item.label,
          is_active: item.is_active,
        }));
      }

      return [];
    } catch (error) {
      console.error("Error fetching users data:", error);
      toast.error("Error fetching users data.");
      return [];
    }
  });

  // Keep the legacy module-level mirror in sync on EVERY call, including cache
  // hits. Previously `userDropdownOptions` was only assigned inside the fetcher,
  // so whenever cachedDropdown served a cached value the fetcher never ran and
  // the mirror stayed empty — every caller doing `[...userDropdownOptions]`
  // (all-assets, categorised-assets, AssignAssetModal, location-transfer, …)
  // then rendered an empty user dropdown.
  userDropdownOptions = options ?? [];

  return userDropdownOptions;
};



export const uploadUserProfileImage = async (userId: number, file: File) => {
  const formData = new FormData();
  formData.append('profile_image', file);
  formData.append('user_id', String(userId));

  const response = await axios.post(
    `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/update-user-profile-image`,
    formData,
    {
      withCredentials: true,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  );
  return response.data;
};


export const adminDirectChangeUserPassword = async (payload: {
  userId: number;
  newPassword: string;
  sendEmailNotification?: boolean;
}) => {
  try {
    const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/change-user-password-by-admin`;

    const response = await api.post(
      apiUrl,
      payload,
      {
        withCredentials: true,
        headers: {},
      }
    );

    return response.data;
  } catch (error: any) {
    console.error("Admin Change Password Error:", error);
    const errorMessage = error.response?.data?.message || "Failed to change user password.";
    throw new Error(errorMessage);
  }
}