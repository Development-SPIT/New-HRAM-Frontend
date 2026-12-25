import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// Minimal version for dropdowns, selectors, etc.
export interface UserOption {
  id: string | number;
  name: string;
  department_id?: number | null;
  role?: string | number;
}

// Full response from backend
export interface OrganizationUser {
  user_id: number;
  first_name: string;
  last_name: string | null;
  users_business_email: string | null;
  phone_number: string | null;
  department_id: number | null;
  designation_id: number | null;
  branch_id: number | null;
  is_active: boolean;
  profile_image: string | null;
  created_at: string;
  updated_at: string;
  user_role?: {
    role_id: number;
    role_name: string;
  };
   status?: "Active" | "Inactive";
   last_login: string;
  [key: string]: any;

}

export interface FetchUsersResult {
  allUsers: OrganizationUser[];
  filteredUsers: OrganizationUser[];
  userOptions: UserOption[]; // optional: for use in dropdowns
}


export interface AddUserPayload {
  firstName: string;
  middleName?: string;
  lastName: string;
  phoneNumber: string;
  emailAddress: string;
  branch: number; // assuming multi-select but backend wants one
  department: string;
  designation: string;
  role: string;
  isDepartmentHead?: boolean;
  address: {
    street: string;
    landmark: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
}


export const updateUser = async (payload: AddUserPayload) => {
  try {
    const apiUrl = `${API_URL}/organizational-profile/update-user-management-data`;

    const response = await axios.post(apiUrl, payload, {
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
      },
    });

    return response.data;
  } catch (error: any) {
    console.error("Error updating user:", error);
    throw error.response?.data || { message: "An error occurred" };
  }
};

export const fetchOrganizationUsers = async (
  branchId: string | number | null = null,
  departmentId: string | number | null = null
): Promise<FetchUsersResult> => {

  try {
    const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/fetchAllUsers`;

    const response = await axios.get(apiUrl, {
      params: {
        ...(branchId && { branch_id: branchId }),
        ...(departmentId && { department_id: departmentId }),
      },
      withCredentials: true,
      headers: {},
    });

    const fetched = response?.data;

    if (!fetched || !Array.isArray(fetched.data)) {
      return { allUsers: [], filteredUsers: [], userOptions: [] };
    }

     const allUsers: OrganizationUser[] = fetched.data.map((user: any) => ({
      ...user,
      status: user.is_active && !user.is_deleted ? "Active" : "Inactive",
    }));
    const filteredUsers = departmentId
      ? allUsers.filter((u) => u.department_id === departmentId)
      : branchId
      ? allUsers // already filtered from backend
      : allUsers;

    const userOptions: UserOption[] = allUsers.map((user) => ({
      id: user.user_id,
      name: user.last_name
        ? `${user.first_name} ${user.last_name}`
        : user.first_name,
      department_id: user.department_id,
      role: user.user_role?.role_name,
    }));

    return { allUsers, filteredUsers, userOptions };
  } catch (error) {
    console.error("Error fetching users:", error);
    return { allUsers: [], filteredUsers: [], userOptions: [] };
  }
};






export const fetchSingleUserDetails = async (
  userId: number | string
): Promise<OrganizationUser | null> => {
  try {
    const apiUrl = `${API_URL}/organizational-profile/fetch-single-user-profile`;

    const response = await axios.post(
      apiUrl,
      { user_id: userId },
      {
        withCredentials: true,
        headers: {},
      }
    );

    const userData: OrganizationUser | null = response.data?.data?.usersData || null;

    return response.data?.data ?? null;
  } catch (error: any) {
    console.error("Error fetching user details:", error.message || error);
    return null;
  }
};