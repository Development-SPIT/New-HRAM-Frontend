import axios from "axios";
import { cachedDropdown, invalidateDropdown, DROPDOWN_KEYS } from "@/shared/utils/dropdownCache";
import { notifyLoadError } from "@/app/utils/notifyLoadError";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// 👇 Final shape expected in your UI
export interface Department {
  id: string;
  name: string;
  description: string;
  /** Name of the department head. fetchPublicDepartments returns the user object instead. */
  manager: any;
  managerId: string;
  employees: number;
  designationCount?: number;
  canDelete?: boolean;
  status: "Active" | "Inactive";
  createdAt: string;
  role?: number;
   designations: string[];
}

// 👇 Raw API shape (based on what you shared)
interface RawApiDepartment {
  departmentId: number;
  departmentName: string;
  dept_description: string | null;
  active: boolean;
  createdAt: string;
  employeeCount: number;
  designations: string[];
  designationCount:number;
  departmentHead?: {
    user_id: number;
    first_name: string;
    last_name: string | null;
  };
  departmentHeadName:string;
  departmentHeadId?: number;
  linked_designations?: number[];
}


interface ApiResponse {
  result: {
    data: RawApiDepartment[];
  };
}

export interface DepartmentOption {
  value: string | number;
  label: string;
}

export let departmentOption: any[] = [];


export const fetchPublicDepartments = async (): Promise<Department[]> => {
  try {
    const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/fetchDepartmentconfig`;
    const response = await axios.get<ApiResponse>(apiUrl, {
      withCredentials: true,
      headers: {},
    });

    const rawDepartments = response.data.result.data;

    return rawDepartments.map((dept) => ({
      id: String(dept.departmentId),
      name: dept.departmentName,
      description: dept.dept_description ?? "",
      manager: dept.departmentHead, // placeholder
      managerId: "", // placeholder
      employees: 0,
      designations: [],
      status: dept.active ? "Active" : "Inactive",
      createdAt: dept.createdAt,
    }));
  } catch (error) {
    console.error("Error fetching departments:", error);
    throw error;
  }
};

export const fetchDepartments = async (searchQuery: any): Promise<Department[]> => {
  try {
    const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/getOrganizationDepartments`;

    const response = await axios.get<ApiResponse>(apiUrl, {
      params: { search: searchQuery },
      withCredentials: true,
      headers: {},
    });

    // ✅ Correct path based on your JSON
    const rawDepartments = response.data?.result?.data || [];

    const transformed: Department[] = rawDepartments.map((dept: any) => ({
      id: String(dept.departmentId),
      name: dept.departmentName,
      description: dept.dept_description ?? "",
      manager: dept.departmentHeadName || "",
      managerId: dept.departmentHeadId || null,
      employees: dept.employeeCount || 0,
      designationCount: dept.designationCount || 0,
      canDelete: dept.canDelete,
      status: dept.active ? "Active" : "Inactive",
      statusCode: dept.active,
      createdAt: dept.createdAt,
      designations: dept.designations || [],
    }));

    return transformed;

  } catch (error) {
    notifyLoadError(error, "data");
    console.error("Error fetching departments:", error);
    return []; // Safe fallback
  }
};



 

export const fetchDepartmentsDropdown = async (): Promise<DepartmentOption[]> => {
  return cachedDropdown(DROPDOWN_KEYS.DEPARTMENT, async () => {
    const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/getOrganizationDepartmentsForDropdown`;

    const response = await axios.get<ApiResponse>(apiUrl, {
      withCredentials: true,
      headers: {},
    });

    const rawDepartments = response.data.result.data || [];

    departmentOption = rawDepartments.map((dept: any) => ({
      value: String(dept.department_id),
      label: dept.department_name,
    }));

    return departmentOption;
  });
};

export const addDepartment = async (
  payload: {
    departmentIds: number[];
    existingDepartmentNames: string[];
    newDepartmentNames: string[];
    departmentHeadId?: string;
    dept_description: string;
  }
) => {
  const path = `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/setDepartments`;

  const response = await axios.post(path, payload, {
    withCredentials: true,
    headers: {},
  });

  invalidateDropdown(DROPDOWN_KEYS.DEPARTMENT);
  return response.data;
};

// api/departments.ts
export const editDepartment = async (
  id: number,
  payload: {
    departmentName: string;
    dept_description: string;
    departmentHeadId?: string;
  }
) => {
  const path = `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/editDepartment?id=${id}`;

  const response = await axios.post(path, payload, {
    withCredentials: true,
    headers: {},
  });

  invalidateDropdown(DROPDOWN_KEYS.DEPARTMENT);
  return response.data;
};


export const deleteDepartment= async (departmentId: number): Promise<{ status: number; message: string }> => {
  const path = `${API_URL}/organizational-profile/removeDepartments`;

  try {
    const response = await axios.post(
      path,
      { departmentId },
      {
        withCredentials: true,
        headers: {},
      }
    );

    invalidateDropdown(DROPDOWN_KEYS.DEPARTMENT);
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


export const disableDepartment= async (departmentId: number): Promise<{ status: number; message: string }> => {
  const path = `${API_URL}/organizational-profile/disable-department`;

  try {
    const response = await axios.post(
      path,
      { departmentId },
      {
        withCredentials: true,
        headers: {},
      }
    );

    invalidateDropdown(DROPDOWN_KEYS.DEPARTMENT);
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


export const enableDepartment= async (departmentId: number): Promise<{ status: number; message: string }> => {
  const path = `${API_URL}/organizational-profile/enable-department`;

  try {
    const response = await axios.post(
      path,
      { departmentId },
      {
        withCredentials: true,
        headers: {},
      }
    );

    invalidateDropdown(DROPDOWN_KEYS.DEPARTMENT);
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

// Rules for NEW department names (same as backend organizational-profile.service.ts).
const DEPARTMENT_NAME_MAX_LENGTH = 50;
const DEPARTMENT_NAME_PATTERN = /^[\p{L}\p{M} ]+$/u;

export const getDepartmentNameError = (raw: unknown): string => {
  const name = String(raw ?? "").trim();
  if (!name) return "Department name is required.";
  if (name.length > DEPARTMENT_NAME_MAX_LENGTH)
    return `Department name cannot exceed ${DEPARTMENT_NAME_MAX_LENGTH} characters.`;
  if (!DEPARTMENT_NAME_PATTERN.test(name))
    return "Department name can only contain letters and spaces.";
  if (!/\p{L}/u.test(name)) return "Department names must contain at least one letter.";
  return "";
};
