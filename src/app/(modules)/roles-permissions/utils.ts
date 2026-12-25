// In-use gate. Prefer the backend flag (all-branch user count); fall back to userCount.
export const isRoleInUse = (row: any) =>
  typeof row?.canDelete === "boolean" ? !row.canDelete : Number(row?.userCount || 0) > 0;
export const ROLE_NAME_MAX_LENGTH = 50;

/**
 * Role name rules (NA-3570, NA-3571), kept in step with the backend validator:
 * trimmed, 1 to 50 characters, no digits 0-9.
 */
export function validateRoleName(raw: string): { value?: string; error?: string } {
  const value = (raw ?? "").trim();
  if (!value) return { error: "Role name is required" };
  if (value.length > ROLE_NAME_MAX_LENGTH) {
    return { error: `Role name can be at most ${ROLE_NAME_MAX_LENGTH} characters` };
  }
  if (/[0-9]/.test(value)) return { error: "Role name cannot contain numbers" };
  return { value };
}
