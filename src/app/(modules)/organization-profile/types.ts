export interface AppFormData {
  organizationName: string | null;
  contactNumber: string | null;
  email: string | null;
  hqAddress: string | null;
  hqAddressFields: {
    street: string | null;
    city: string | null;
    state: string | null;
    postalCode: string | null;
    landmark?: string | null;
    country: string | null;
  };
  industryType: string | null;
  establishedDate: string | null;
  website: string | null;
  financialYear: string | null;
  baseCurrency: string | null;
  dateFormat: string | null;
  timeZone: string | null;
  gstNumber: string | null;
  primaryContactName: string | null;
  primaryContactEmail: string | null;
  primaryContactPhone: string | null;
  primaryContactRole: string | null;
  billingContactName: string | null;
  billingContactEmail: string | null;
  billingContactPhone: string | null;
  billingContactRole: string | null;
  themeMode: "light" | "dark" | "custom";
  customThemeColor: string | null;
  logo: string | null;
  logoPreviewBase64: string | null;
}

// BRANCH RELATED INTERFACES
export interface Branch {
  branch_id: string | null;
  branch_name: string | null;
  contact_number: string | null;
  alternative_contact_number: string | null;
  branch_email: string | null;
  gstNo: string | null
  established_date: string | Date | null; // ✅ Add this
  address: {
    branch_street: string | null;
    branch_landmark?: string | null;
    city: string | null;
    state: string | null;
    pincode: string | null;
    country: string | null;
  };
  is_active: boolean | null;
  createdAt: string | null;
  updatedAt: string | null;
}

// Single branch object
export interface FormattedBranchResponse {
  branch_id: string | null;
  branch_name: string | null;
  contact_number: string | null;
  alternative_contact_number: string | null;
  branch_email: string | null;
  gstNo: string | null;
  established_date: string | Date | null;
  address: {
    branch_street: string | null;
    branch_landmark?: string | null;
    city: string | null;
    state: string | null;
    pincode: string | null;
    country: string | null;
  };
  city_id: number | null;
  country_id: number | null;
  is_active: boolean;
  is_deleted: boolean;
  created_by: number | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface BranchPageProps {
  formData: AppFormData;
}

// Currency interface
export interface Currency {
  code: string | null;
  symbol: string | null;
  name: string | null;
  decimalPlaces: number;
  format: string | null;
  label: string | null;
}
