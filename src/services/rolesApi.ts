import axios from 'axios';
import { toast } from 'sonner';
import { cachedDropdown, invalidateDropdown, DROPDOWN_KEYS } from "@/shared/utils/dropdownCache";
export interface Role {
  id: string;
  name: string;
  description: string;
  markAsExternalRole: boolean;
  enableTwoFactorAuth: boolean;
  type: "system" | "custom";
  userCount: number;
  canDelete?: boolean;
  permissionCount:number;
  permissions: string[];
  color: string;
}

interface FetchRolesResponse {
  data: string[];
  total: number;
  currentPage: number;
  totalPages: number;
}


// ----- Save Role -----
export const saveRole = async (
  roleData: Omit<Role, "id" | "userCount" | "permissionCount" | "type" | "color">
): Promise<any> => {
  try {
    const response = await axios.post(
      `${process.env.NEXT_PUBLIC_API_URL}/roles-permissions/insert_organization_role_permission`,
      roleData,
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    if (response.data.status === 200) {
      invalidateDropdown(DROPDOWN_KEYS.ROLE);
      return response.data.data;
    } else {
      throw new Error("Failed to insert role and permission data");
    }
  } catch (error) {
    // no toast here: the caller shows one with the server's reason
    console.error("Error saving role:", error);
    throw error;
  }
};
export const fetchRoles = async (
  searchQuery = ''
): Promise<FetchRolesResponse | []> => {
  const path = `${process.env.NEXT_PUBLIC_API_URL}/roles-permissions/getAll`;

  try {
    const response = await axios.get(path, {
      withCredentials: true,
      headers: {},
      params: {
        search: searchQuery,
      },
    });

    const { data, total, currentPage, totalPages } = response.data;

    return { data, total, currentPage, totalPages };
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response) {
        toast.error(`Server Error: ${error.response.data.message}`);
      } else if (error.request) {
        console.error('No response received from the server');
        toast.error('An error occurred while fetching roles');
      } else {
        console.error('Error:', error.message);
        toast.error('An error occurred while fetching roles');
      }
    } else {
      console.error('Unknown error:', error);
      toast.error('An unknown error occurred while fetching roles');
    }

    return [];
  }
};



export interface RoleOption {
  value: string; // always string for consistency
  label: string;
}

export let roleOptions: RoleOption[] = [];

export const fetchRolesforDropdown = async (): Promise<void> => {
  await cachedDropdown(DROPDOWN_KEYS.ROLE, async () => {
    try {
      const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/roles-permissions/getAllRolesForDropdown`;

      const response = await axios.get(apiUrl, {
        withCredentials: true,
        headers: {},
      });

      const rawRoles = response.data.data; // already [{ value, label }, ...]


      // No need to remap, just assign
      roleOptions = rawRoles.map((role: any) => ({
        value: String(role.value),   // ensure string
        label: role.label,
      }));

    } catch (error) {
      console.error("Error fetching roles:", error);
      toast.error("Failed to load roles for dropdown");
    }

    return roleOptions;
  });
};



export const deleteRole = async (roleId: number): Promise<any> => {
  const path = `${process.env.NEXT_PUBLIC_API_URL}/roles-permissions/delete-role-permissions`;

  try {
    const response = await axios.post(
      path,
      { role_id: roleId },
      {
        withCredentials: true,
        headers: {},
      }
    );

    if (response.data?.status !== 200) {
      throw new Error(response.data?.message || "Failed to delete role");
    }

    invalidateDropdown(DROPDOWN_KEYS.ROLE);
    return response.data; // always guaranteed success here
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Error deleting role");
  }
};



