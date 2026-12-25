import {
  cachedDropdown,
  DROPDOWN_KEYS,
  invalidateDropdown,
} from "@/shared/utils/dropdownCache";
import { FEATURE_IDS } from "@/constants/featureIds";
import { clearRestrictionCache } from "@/services/subscription/restrictionCache";
import axios from "axios";
import { toast } from "sonner";
import { downloadFile } from "@/shared/utils/downloadFile";


const EMPTY_BRANCH_META = {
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

export const getOrgBranches = async (dto: any) => {
  try {
    const path = `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/getOrganizationBranches`;


    const response = await axios.post(path, dto, {
      withCredentials: true,
      headers: {},
    });

    const apiRes = response.data;

    if (!apiRes?.data) {
      toast.error(apiRes?.message || "No branches found");
      return { list: [], meta: { ...EMPTY_BRANCH_META } };
    }

    // Pass the server meta straight through — it already matches ServerMeta.
    return {
      list: apiRes.data || [],
      meta: { ...EMPTY_BRANCH_META, ...(apiRes.meta || {}) },
    };
  } catch (error: any) {
    console.error("Error fetching branches:", error);

    if (axios.isAxiosError(error)) {
      if (error.response) {
        toast.error(`Server Error: ${error.response.data?.message}`);
      } else if (error.request) {
        toast.error("No response from server");
      } else {
        toast.error(error.message);
      }
    } else {
      toast.error("Unknown error occurred");
    }

    return { list: [], meta: { ...EMPTY_BRANCH_META } };
  }
};

export const updateBranchById = async (
  payload: any,
  branch_id: string | number,
) => {
  if (!branch_id) throw new Error("branch_id is missing!");
  if (!payload) throw new Error("payload is missing!");

  try {
    const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/edit-org-branch-by-id`;
    const response = await axios.post(
      apiUrl,
      { ...payload, branch_id },
      {
        withCredentials: true,
        headers: {},
      },
    );
    invalidateDropdown(DROPDOWN_KEYS.BRANCH);
    return response.data; // ✅ just return data
  } catch (error: any) {
    console.error("Update branch Error:", error);
    throw error.response?.data || { message: "Failed to update branch" };
  }
};

export const checkActiveHeadBranchExists = async (): Promise<{
  success: boolean;
  hasActiveHeadBranch: boolean;
  headBranch?: any;
}> => {
  try {
    const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/has-active-head-branch`;
    const response = await axios.get(apiUrl, {
      withCredentials: true,
      headers: {},
    });
    return response.data;
  } catch (error: any) {
    console.error("Check Active Head Branch Error:", error);
    return { success: false, hasActiveHeadBranch: false, headBranch: null };
  }
};

export const createOrgBranch = async (payload: any) => {
  try {
    const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/create-new-branch`;
    const response = await axios.post(apiUrl, payload, {
      withCredentials: true, // ← this ensures Set-Cookie from backend is applied
      headers: {},
    });
    invalidateDropdown(DROPDOWN_KEYS.BRANCH);
    clearRestrictionCache(FEATURE_IDS.BRANCH);

    return response.data;
  } catch (error: any) {
    console.error("Create Branch Error:", error);
    throw error.response?.data || { message: "Failed to create branch" };
  }
};

export const getBranchById = async (branch_id: number | string) => {

  try {
    const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/get-org-branch-by-id`;

    const response = await axios.post(
      apiUrl,
      { branch_id },
      {
        withCredentials: true,
        headers: {},
      },
    );

    const data = response.data.data;

    return data;
  } catch (error: any) {
    throw error.response?.data || { message: "Failed to get Branch" };
  }
};

export const deleteBranches = async (
  branchIdOrPayload: number[] | Record<string, any>
) => {
  if (!branchIdOrPayload) {
    console.error("Branch_id is not provided!");
  }

  const isArray = Array.isArray(branchIdOrPayload);

  try {
    const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/delete-org-branch`;

    const response = await axios.post(
      apiUrl,
      isArray ? { branch_id: branchIdOrPayload } : branchIdOrPayload,
      {
        withCredentials: true,
        headers: {},
      },
    );

    invalidateDropdown(DROPDOWN_KEYS.BRANCH);

    clearRestrictionCache(FEATURE_IDS.BRANCH);
    return response.data; // return the API response for caller use
  } catch (error: any) {
    console.error("Delete Branch Error:", error);
    throw error?.response?.data || { message: "Failed to delete Branch" };
  }
};

export const activatebranches = async (
  branchIdsOrPayload: number[] | Record<string, any>,
) => {
  const isArray = Array.isArray(branchIdsOrPayload);
  if (isArray && branchIdsOrPayload.length === 0) {
    throw new Error("branchIds must be a non-empty array");
  }

  try {
    const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/activate-org-branch`;

    const response = await axios.post(
      apiUrl,
      isArray ? { branchIds: branchIdsOrPayload } : branchIdsOrPayload,
      {
        withCredentials: true,
        headers: {},
      },
    );

    invalidateDropdown(DROPDOWN_KEYS.BRANCH);
    return response.data;
  } catch (error: any) {
    console.error("Activate branches Error:", error);
    throw error.response?.data || { message: "Failed to activate branches" };
  }
};

export const deactivatebranches = async (
  branchIdsOrPayload: number[] | Record<string, any>,
) => {
  const isArray = Array.isArray(branchIdsOrPayload);
  if (isArray && branchIdsOrPayload.length === 0) {
    throw new Error("branchIds must be a non-empty array");
  }

  try {
    const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/deactivate-org-branch`;

    const response = await axios.post(
      apiUrl,
      isArray ? { branchIds: branchIdsOrPayload } : branchIdsOrPayload,
      {
        withCredentials: true,
        headers: {},
      },
    );

    invalidateDropdown(DROPDOWN_KEYS.BRANCH);
    return response.data;
  } catch (error: any) {
    console.error("Deactivate branches Error:", error);
    throw error.response?.data || { message: "Failed to deactivate branches" };
  }
};

export const downloadBranchImportTemplate = async () => {
  try {
    const response = await axios.get(
      `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/download-excle-for-branches-import`,
      {
        responseType: "arraybuffer",
        withCredentials: true,
        headers: {
        },
      },
    );

    const blob = new Blob([response.data], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    downloadFile(blob, "branch_template.xlsx");
    toast.success("Template downloaded successfully!");
  } catch (error: any) {
    console.error("Error downloading the branch template:", error);
    toast.error("Failed to download branch template");
  }
};

export const branchesExport = async (dto: any) => {
  try {
    const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/export-orgnization-branches`;

    const response = await axios.post(apiUrl, dto, {
      responseType: "blob",
      withCredentials: true,
      headers: {},
    });

    /* ---------------- Filename handling ---------------- */
    let fileName = "organization-branches.xlsx";
    const contentDisposition = response.headers["content-disposition"];

    if (contentDisposition) {
      const match = contentDisposition.match(
        /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/,
      );
      if (match?.[1]) {
        fileName = match[1].replace(/['"]/g, "");
      }
    }

    /* ---------------- Download file ---------------- */
    const blob = new Blob([response.data], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    downloadFile(blob, fileName);
    toast.success("Branches exported successfully");
  } catch (error: any) {
    console.error("❌ Branch export failed:", error);

    if (axios.isAxiosError(error)) {
      toast.error(error.response?.data?.message || "Failed to export branches");
    } else {
      toast.error("Something went wrong while exporting");
    }
  }
};

export interface BranchOption {
  value: number | string;
  label: string;
  city: string;
  state: string;
}

// Exported array to hold branch options

export let organizationBranches: BranchOption[] = [];

export const branchDropdownOptions = async (): Promise<BranchOption[]> => {
  return cachedDropdown(DROPDOWN_KEYS.BRANCH, async () => {
    const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/getOrganizationBranches-for-dropdown`;

    const response = await axios.get(apiUrl, {
      withCredentials: true,
      headers: {},
    });

    const fetchedBranches = response.data?.data || [];

    organizationBranches = fetchedBranches;

    return fetchedBranches;
  });
};