// Helper function to parse address string into components
export const parseAddress = (addressString: string) => {
  const lines = addressString.split("\n");
  return {
    street: lines[0] ?? "",
    landmark: "",
    postalCode: "",
    city: "",
    state: "",
    country: "",
  };
};

// Helper function to combine address fields into string
export const combineAddress = (addressFields: any) => {
  if (!addressFields) return "";

  const parts = [
    addressFields.street,
    addressFields.landmark && `(${addressFields.landmark})`,
    [addressFields.city, addressFields.state, addressFields.postalCode]
      .filter(Boolean)
      .join(" "),
    addressFields.country,
  ].filter(Boolean);

  return parts.join(", ");
};
export const formatAddress = (data: any) => {
  const parts = [
    data.branch_street,
    data.branch_landmark,
    data.city,
    data.state,
    data.pincode,
    data.country,
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(", ") : "-";
};

// In-use gates. The backend decides whether a branch can be deactivated or deleted.
export const isBranchDeactivateBlocked = (row: any) => row?.canDeactivate === false;

export const isBranchDeleteBlocked = (row: any) => row?.canDelete === false;
// In-use gate. Prefer the backend flag (all-branch usage); fall back to the counts.
export const isDepartmentInUse = (row: any) =>
  typeof row?.canDelete === "boolean"
    ? !row.canDelete
    : Number(row?.designationCount || 0) > 0 || Number(row?.employees || 0) > 0;

// In-use gate. Prefer the backend flag (all-branch usage); fall back to employees.
export const isDesignationInUse = (row: any) =>
  typeof row?.canDelete === "boolean" ? !row.canDelete : Number(row?.employees || 0) > 0;
// Designation names may contain only letters (any language) and spaces.
export const DESIGNATION_NAME_PATTERN = /^[\p{L}\p{M} ]+$/u;

export const isInvalidDesignationName = (name: string) => {
  const trimmedName = name.trim();
  return trimmedName !== "" && !DESIGNATION_NAME_PATTERN.test(trimmedName);
};

// Removes anything that is not a letter or space while the user types a new name.
export const sanitizeNameInput = (value: string) =>
  value.replace(/[^\p{L}\p{M} ]/gu, "");

export const hasDepartmentNameLetter = (name: string) => /\p{L}/u.test(name.trim());
