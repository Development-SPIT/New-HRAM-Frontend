import { NAME_PATTERN } from "@/shared/utils/nameValidation";
import { SUPER_ADMIN_ROLE_ID } from "./constants";

export const isSuperAdminUser = (u: any) =>
  Number(u?.user_role?.role_id ?? u?.role_id) === SUPER_ADMIN_ROLE_ID ||
  u?.user_role?.role_name === "Super Admin";

export const isUserSelectable = (u: any) => !isSuperAdminUser(u);

export const userRowKey = (r: any) => r.user_id as number;

export const displayOrDash = (value: unknown): string => {
  if (value === null || value === undefined) return "-";
  if (typeof value === "string") return value.trim() || "-";
  return String(value);
};

// In-use gate. Prefer the backend flag (all-branch usage); fall back to the count.
export const isUserInUse = (row: any) =>
  typeof row?.canDelete === "boolean"
    ? !row.canDelete
    : Number(row?.usageCount || 0) > 0;

export const MAX_PASSWORD_LENGTH = 128;

export const NAME_FIELDS = ["first_name", "middle_name", "last_name"];

export const NAME_LABELS: Record<string, string> = {
  first_name: "First Name",
  middle_name: "Middle Name",
  last_name: "Last Name",
};

export const passwordError = (value: string): string | undefined => {
  if (!value) return undefined;
  if (value.length < 8) return "Password must be at least 8 characters.";
  if (value.length > MAX_PASSWORD_LENGTH) {
    return `Password cannot exceed ${MAX_PASSWORD_LENGTH} characters.`;
  }
  if (!/[a-z]/.test(value) || !/[A-Z]/.test(value) || !/\d/.test(value)) {
    return "Password must contain uppercase, lowercase, and a number.";
  }
  return undefined;
};

export const importNameError = (label: string, value: any): string | null => {
  const v = value === null || value === undefined ? "" : String(value).trim();
  if (!v || NAME_PATTERN.test(v)) return null;
  return /\d/.test(v) ? `${label} cannot contain numbers` : `${label} can contain letters only`;
};

export const validateImportPassword = (val: any): string | null => {
  const p = val === null || val === undefined ? "" : String(val).trim();
  if (!p) return "Password is required";
  if (p.length < 8) return "Password must be at least 8 characters";
  if (p.length > 128) return "Password cannot exceed 128 characters";
  if (!/[a-z]/.test(p) || !/[A-Z]/.test(p) || !/\d/.test(p)) {
    return "Password must contain uppercase, lowercase, and a number";
  }
  return null;
};
