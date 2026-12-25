"use client";

import axios from "axios";
import { requestSessionRefresh } from "@/app/(auth)/api/session";
import { notifyLoadError } from "@/app/utils/notifyLoadError";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL as string;



export const fetchRolePolicy = async (roleId: number): Promise<any> => {
  if (!roleId) return;

  try {
    const response = await axios.get(
      `${API_BASE_URL}/policy-builder/role-policies`,
      {
        params: { roleId: roleId },
        withCredentials: true,
        headers: {},
      }
    );

    if (response.status === 200) {
      return response.data;
    }
  } catch (error) {
    notifyLoadError(error, "data");
    console.error("Error fetching role details:", error);
  }
};


export const upsertRolePolicies = async (
  roleId: number,
  modules: any[],
  attrs: any[],
   roleData: any
): Promise<any> => {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/policy-builder/upsert-multiple`,
      {
        roleId,
        modules,
        attrs,
        roleData
      },
      {
        withCredentials: true,
        headers: {},
      }
    );

    // NA-2977: if the admin just edited their own role, apply it immediately
    // instead of waiting for a reload. Harmless for other roles (no change).
    await requestSessionRefresh({ force: true });

    return response.data;
  } catch (error) {
    console.error("Error updating role policies:", error);
    throw error;
  }
};


