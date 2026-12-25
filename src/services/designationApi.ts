import axios from "axios";
import { cachedDropdown, invalidateDropdown, DROPDOWN_KEYS } from "@/shared/utils/dropdownCache";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export interface Designation {
  id: string;
  title: string;
  description: string;
  level: number;
  departmentId?: number;
  parentDepartmentName?: string;
  employees: number;
  reportsTo?: string;
  canDelete?: boolean;
  is_active: "Active" | "Inactive";
  created_at: string;
}

interface RawApiDesignation {
  designation_id: number;
  designation_name: string;
  desg_description?: string | null;
  level?: number;
  parent_department?: number;
  parent_department_name?: string;
  user_count?: number;
  canDelete?: boolean;
  reportsTo?: number;
  is_active: boolean;
  created_at: string;
}

// Only for the public API


interface ApiResponse {
  result: {
    data: RawApiDesignation[];
  };
}

// services/orgDesignations.api.ts

export interface AddDesignationsPayload {
  existingDesignationNames: string[];
  newDesignationNames: string[];
}

export const addDesignations = async (payload: AddDesignationsPayload) => {
  const path = `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/setDesignations`;

  const response = await axios.post(path, payload, {
    withCredentials: true,
    headers: {},
  });

  invalidateDropdown(DROPDOWN_KEYS.DESIGNATION);
  return response.data;
};

export const updateDesignation = async (
  designationId: number,
  designation_name: string,
  departmentId: number  ,
  desg_description:string,
) => {
  const path = `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/editDesignation?id=${designationId}`;

  const response = await axios.post(
    path,
    { designation_name,desg_description, departmentId },
    {
      withCredentials: true,
      headers: {},
    },
  );

  invalidateDropdown(DROPDOWN_KEYS.DESIGNATION);
  return response.data;
};

export const fetchPublicDesignations = async (
  department_name?: string
): Promise<any> => {
  const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/fetchDesignationsconfig`;

  const response = await axios.post(
    apiUrl,
    department_name ? { department_name: department_name.trim() } : {},
    {
      withCredentials: true,
      headers: {},
    }
  );

  const raw = response.data.result.data;

  const transformed = raw.map((d: any) => ({
    id: String(d.designationId),
    title: d.designationName,
    departmentId: d.department_id,
    is_active: d.isActive ? "Active" : "Inactive",
    created_at: d.createdAt,
  }));

  return {
    transformed,
    dropdownOptions: transformed.map((d: any) => ({
      value: d.id,
      label: d.title,
    })),
  };
};



export interface DesignationOption {
  value: string; // use string for consistency
  label: string;
}

export let designationOptions: DesignationOption[] = [];

export const fetchDesignations = async (searchQuery:any=''): Promise<Designation[]> => {
  try {
    const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/getOrganizationDesignation`;

    const response = await axios.get<ApiResponse>(apiUrl, {
      withCredentials: true,
      params: searchQuery,
      headers: {},
    });

    const rawDesignations = response.data.result.data;

    const transformed: Designation[] = rawDesignations.map((d) => ({
      id: String(d.designation_id),
      title: d.designation_name,
      description: d.desg_description ?? "",
      level: d.level ?? 0,
      departmentId: d.parent_department ,
      parentDepartmentName:d.parent_department_name,
      employees: d.user_count ?? 0,
      canDelete: d.canDelete,
      reportsTo: d.reportsTo ? String(d.reportsTo) : undefined,
      is_active: d.is_active ? "Active" : "Inactive",
      status: d.is_active,
      created_at: d.created_at,
    }));
    
    
    // Build dropdown options (all values as string)
    designationOptions = rawDesignations.map((d) => ({
      value: String(d.designation_id),
      label: d.designation_name,
    }));

    return transformed;
  } catch (error) {
    console.error("Error fetching designations:", error);
    throw error;
  }
};

export const fetchDesignationsDropdown = async (): Promise<DesignationOption[]> => {
  return cachedDropdown(DROPDOWN_KEYS.DESIGNATION, async () => {
    try {
      const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/getOrganizationDesignationDropdown`;

      const response = await axios.get<ApiResponse>(apiUrl, {
        withCredentials: true,
        headers: {},
      });

      const rawDesignations = response.data.result.data;


      // Build dropdown options (all values as string)
      designationOptions = rawDesignations.map((d) => ({
        value: String(d.designation_id),
        label: d.designation_name,
      }));

      return designationOptions;
    } catch (error) {
      console.error("Error fetching designations:", error);
      throw error;
    }
  });
};


export const fetchDesignationsByDepartment = async (departmentId: string): Promise<DesignationOption[]> => {
  try {
    const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/getDesignationsByDepartment?department_id=${departmentId}`;

    const response = await axios.get<ApiResponse>(apiUrl, {
      withCredentials: true,
      headers: {},
    });

    const rawDesignations = response.data.result.data;

    return rawDesignations.map((d) => ({
      value: String(d.designation_id),
      label: d.designation_name,
    }));
  } catch (error) {
    console.error("Error fetching designations:", error);
    throw error;
  }
};

export const deleteDesignation= async (designation_id: number): Promise<{ status: number; message: string }> => {
  const path = `${API_URL}/organizational-profile/removeDesignation`;

  try {
    const response = await axios.post(
      path,
      { designation_id },
      {
        withCredentials: true,
        headers: {},
      }
    );

    invalidateDropdown(DROPDOWN_KEYS.DESIGNATION);
    return response.data;
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      if (error.response) {
        console.error("Server Error:", error.response.data.message);
        throw new Error(error.response.data.message || "Server error");
      } else if (error.request) {
        console.error("No response from server");
        throw new Error("No response from server");
      } else {
        console.error("Error:", error.message);
        throw new Error(error.message);
      }
    }
    console.error("Unknown error:", error);
    throw new Error("Unknown error occurred");
  }
};


export const disableDesignation= async (designation_id: number): Promise<{ status: number; message: string }> => {
  const path = `${API_URL}/organizational-profile/disable-designation`;

  try {
    const response = await axios.post(
      path,
      { designation_id },
      {
        withCredentials: true,
        headers: {},
      }
    );

    invalidateDropdown(DROPDOWN_KEYS.DESIGNATION);
    return response.data;
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      if (error.response) {
        console.error("Server Error:", error.response.data.message);
        throw new Error(error.response.data.message || "Server error");
      } else if (error.request) {
        console.error("No response from server");
        throw new Error("No response from server");
      } else {
        console.error("Error:", error.message);
        throw new Error(error.message);
      }
    }
    console.error("Unknown error:", error);
    throw new Error("Unknown error occurred");
  }
};


export const enableDesignation= async (designation_id: number): Promise<{ status: number; message: string }> => {
  const path = `${API_URL}/organizational-profile/enable-designation`;

  try {
    const response = await axios.post(
      path,
      { designation_id },
      {
        withCredentials: true,
        headers: {},
      }
    );

    invalidateDropdown(DROPDOWN_KEYS.DESIGNATION);
    return response.data;
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      if (error.response) {
        console.error("Server Error:", error.response.data.message);
        throw new Error(error.response.data.message || "Server error");
      } else if (error.request) {
        console.error("No response from server");
        throw new Error("No response from server");
      } else {
        console.error("Error:", error.message);
        throw new Error(error.message);
      }
    }
    console.error("Unknown error:", error);
    throw new Error("Unknown error occurred");
  }
};