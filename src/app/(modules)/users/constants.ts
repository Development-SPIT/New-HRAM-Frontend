// Define initial form state
export const CLEARFORM = {
  first_name: "",
  middle_name: "",
  last_name: "",
  users_business_email: "",
  phone_number: "",
  branch: [], // not using
  role_id: "",
  designation_id: "",
  department_id: "",
  is_active: false,
  is_department_head: false,
  emp_id: "",
  branch_id: "",
  branch_access: [],
  auto_generate_password: false,
  force_password_change_first_login: false,
  password: "",
  invite_user: false,
  documents: "",
};

// Define initial validation state
export const CLEARVALIDATION = {
  first_name: "",
  middle_name: "",
  last_name: "",
  users_business_email: "",
  phone_number: "",
  role_id: "",
  designation_id: "",
  department_id: "",
  emp_id: "",
  branch_id: "",
  password: "",
};
// ======================
// STATUS BADGE CONFIG
// ======================
export const STATUS_BADGE: any = {
  ACTIVE: { label: "Active", color: "green" },
  INACTIVE: { label: "Inactive", color: "red" },
  INVITED: { label: "Invited", color: "blue" },
  EXPIRED: { label: "Reinvite", color: "orange" },
  UNKNOWN: { label: "Unknown", color: "orange" },
};

// NA-2959: Super Admin (role_id 1) cannot be deactivated or deleted, so it is
// not selectable for bulk actions and those row actions are hidden.
export const SUPER_ADMIN_ROLE_ID = 1;
