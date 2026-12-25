"use client";
import { CancelActionButton } from "@/app/(common)/(components)/(models)/buttons";
import { CURRENCIES } from "@/constants/currencies";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Tabs, TabsContent } from "@/app/(common)/(components)/(models)/tabs";
import Counts from "./(components)/Counts";
import Header from "./(components)/Header";
import NavBar from "./(components)/NavBar";
import DeginationAndDepartment from "./(components)/DepartmentDesignationTab";
import { AppFormData, Currency } from "./types";
import { fetchContactInfo, updateContactInfo } from "./organizationProfileApi";
import { useAuthStore } from "@/app/(auth)/store/authStore";
import Loader from "@/app/(common)/(components)/(models)/Loader";
import { Badge } from "@/app/(common)/(components)/(models)/badge";
import { Button } from "@/app/(common)/(components)/(models)/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/app/(common)/(components)/(models)/card";
import { Checkbox } from "@/app/(common)/(components)/(models)/checkbox";
import { Input } from "@/app/(common)/(components)/(models)/input";
import { Label } from "@/app/(common)/(components)/(models)/label";
import { Textarea } from "@/app/(common)/(components)/(models)/textarea";
import { COUNTRYIES } from "@/constants/countries";
import { DATE_FORMATS } from "@/constants/dateFormats";
import { INDIAN_TIMEZONES } from "@/constants/indiaTimezones";
import { INDIAN_STATES } from "@/constants/indianStates";
import { RoutePermissionGuard } from "@/app/permissions/RoutePermissionGuard";
import {
  hasAnyViewAccess,
  hasEditAccess,
  hasViewAccess,
} from "@/shared/utils/permissionChecks";
import {
  Briefcase,
  Building2,
  Calendar1,
  CheckCircle2,
  Clock,
  Edit,
  Globe,
  Hash,
  IndianRupee,
  Mail,
  MapPin,
  Phone,
  Save,
  Settings,
  User
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useOrgRefresh } from "@/app/(modules)/contexts/org-setting-refresh-context/OrgRefreshContext";
import { ShadCNSelect } from "@/app/(common)/(components)/(models)/dropdowns";
import BranchTab from "./(components)/BranchTab";
import SubscriptionTab from "./(components)/SubscriptionTab";
import { combineAddress, parseAddress } from "./utils";
import { RequiredMark } from "@/app/(common)/(components)/(models)/inputs";

/**
 * `embed` (Setup guide only): show just one part of the Profile tab inside a
 * setup step, already in edit mode, without the hero header, counts and tabs.
 *   "profile"  → organisation details, primary contact, billing contact
 *   "regional" → Business Configuration (financial year, currency, date format, time zone)
 * `onSaved` is called after a successful save.
 */
export function OrganizationProfile({
  embed,
  onSaved,
}: {
  embed?: "profile" | "regional";
  onSaved?: () => void;
} = {}) {

  const [loading, setLoading] = useState(false);
  const { triggerRefresh } = useOrgRefresh();

  const searchParams = useSearchParams();
  const router = useRouter();
  const permissions = useAuthStore((state) => state.permissions);
  const requestedTab = searchParams.get("tab");
  const accessibleTabs = [
    {
      value: "profile",
      allowed: hasViewAccess("Organization Setting", "Profile"),
    },
    {
      value: "branches",
      allowed: hasViewAccess("Organization Setting", "Branch"),
    },
    {
      value: "departments",
      allowed: hasAnyViewAccess("Organization Setting", [
        "Department",
        "Designation",
      ]),
    },
    {
      value: "subscription",
      allowed: hasViewAccess("Organization Setting", "Subscription"),
    },
  ];
  const firstAccessibleTab =
    accessibleTabs.find((tab) => tab.allowed)?.value ?? "";
  const requestedTabIsAccessible = accessibleTabs.some(
    (tab) => tab.value === requestedTab && tab.allowed,
  );
  const activeTab = embed ? "profile" : requestedTab || firstAccessibleTab || "profile";
  const activeTabPermission =
    activeTab === "departments"
      ? hasViewAccess("Organization Setting", "Department")
        ? "Department"
        : "Designation"
      : ({
        profile: "Profile",
        branches: "Branch",
        subscription: "Subscription",
      } as Record<string, string>)[activeTab] || "Profile";

  useEffect(() => {
    if (embed) return; // inside the Setup guide the URL belongs to the setup step
    if (
      firstAccessibleTab &&
      (!requestedTab || !requestedTabIsAccessible)
    ) {
      router.replace(`/organization-profile?tab=${firstAccessibleTab}`);
    }
  }, [embed, requestedTab, requestedTabIsAccessible, firstAccessibleTab, permissions, router]);

  const [isPrimaryContactSameAsBilling, setIsPrimaryContactSameAsBilling] =
    useState(false);
  const [showAddCurrencyDialog, setShowAddCurrencyDialog] = useState(false);
  const [isHeaderEditing, setIsHeaderEditing] = useState(false);
  const [isProfileEditing, setIsProfileEditing] = useState(!!embed);
  const [newImageUpload, setNewImageUpload] = useState(false);
  const [currencyForm, setCurrencyForm] = useState({
    code: null,
    symbol: null,
    name: null,
    decimalPlaces: "2",
    format: "1,234.56",
  });
  const [currencies, setCurrencies] = useState<Currency[]>(CURRENCIES);
  const initialAddress = "";


  const [formData, setFormData] = useState<AppFormData>({
    organizationName: null,
    contactNumber: null,
    email: null,
    hqAddress: initialAddress,
    hqAddressFields: parseAddress(initialAddress),
    industryType: null,
    establishedDate: null,
    website: null,
    financialYear: null,
    baseCurrency: null,
    dateFormat: null,
    timeZone: null,
    gstNumber: null,
    primaryContactName: null,
    primaryContactEmail: null,
    primaryContactPhone: null,
    primaryContactRole: null,
    billingContactName: null,
    billingContactEmail: null,
    billingContactPhone: null,
    billingContactRole: null,
    themeMode: "light",
    customThemeColor: "#0068FF",
    logo: null,
    logoPreviewBase64: null,
  });


  const [validationErrors, setValidationErrors] = useState<{
    [key: string]: string | null;
  }>({});

  // Remove duplicate useEffect
  useEffect(() => {
    const getData = async () => {
      const data = await fetchContactInfo();
      if (data) {
        const updatedData = {
          ...data,
          primaryContactRole: data.role_name ?? "",
          hqAddress: data.hqAddressFields
            ? combineAddress(data.hqAddressFields)
            : "",
        };
        delete updatedData.role_name;
        setFormData(updatedData);
      }
    };
    getData();
  }, []);

  const refreshOrganizationData = async () => {
    const data = await fetchContactInfo();

    if (data) {
      const updatedData = {
        ...data,
        primaryContactRole: data.role_name ?? "",
        hqAddress: data.hqAddressFields
          ? combineAddress(data.hqAddressFields)
          : "",
      };

      setFormData(updatedData);
      const existingSettings = JSON.parse(
        localStorage.getItem("org_settings") || "{}"
      );

      const updatedSettings = {
        ...existingSettings,
        dateFormat: data.dateFormat || existingSettings.dateFormat || "DD/MM/YYYY",
        timeFormat: data.timeFormat || existingSettings.timeFormat || "hh:mm",
        currency: data.baseCurrency || existingSettings.currency || "INR",
        timezone: data.timeZone || existingSettings.timezone || "Asia/Kolkata",
        financialYear: data.financialYear || existingSettings.financialYear,
      };

      localStorage.setItem(
        "org_settings",
        JSON.stringify(updatedSettings)
      );
      // Update org_settings in localStorage

    }
  };

  const validateForm = (): {
    isValid: boolean;
    errors: Record<string, string>;
  } => {
    const errors: { [key: string]: string } = {};

    // Organization name
    if (!formData.organizationName?.trim()) {
      errors.organizationName = "Organization name is required";
    }

    // Industry type
    if (!formData.industryType?.trim()) {
      errors.industryType = "Industry type is required";
    }

    // GST number
    if (formData.gstNumber?.trim()) {
      // Only validate format if GST number is provided
      const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
      const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

      if (!gstRegex.test(formData.gstNumber) && !panRegex.test(formData.gstNumber)) {
        errors.gstNumber =
          "Please enter a valid GST number or PAN. Example: 22AAAAA0000A1Z5 or ABCDE1234F";
      }
    }

    // If gstNumber is empty, do nothing (not required)
    // State & country (Optional for now to avoid blocking newly registered organizations)
    // if (!formData.hqAddressFields?.state?.trim()) {
    //   errors.state = "State is required";
    // }
    // if (!formData.hqAddressFields?.country?.trim()) {
    //   errors.country = "Country is required";
    // }
    // Postal Code validation (Optional; validate 6-digit format only if provided)


    const postalCode = formData.hqAddressFields?.postalCode;
    const postalCodeStr =
      postalCode !== undefined && postalCode !== null
        ? String(postalCode).trim()
        : "";

    if (postalCodeStr && !/^[1-9][0-9]{5}$/.test(postalCodeStr)) {
      errors.postalCode = "Please enter a valid 6-digit postal code.";
    }

    // Primary contact

    if (!formData.primaryContactEmail?.trim()) {
      errors.primaryContactEmail = "Email is required";
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.primaryContactEmail)) {
        errors.primaryContactEmail = "Please enter a valid email address.";
      }
    }

    if (formData.primaryContactPhone?.trim()) {
      if (!/^\d{10}$/.test(formData.primaryContactPhone)) {
        errors.primaryContactPhone =
          "Please enter a valid 10-digit phone number.";
      }
    }

    // Billing contact
    if (!isPrimaryContactSameAsBilling) {
      const nameRegex = /^[A-Za-z\s.'-]*$/;
      if (!formData.billingContactName?.trim()) {
        errors.billingContactName = "Billing contact name is required";
      } else if (!nameRegex.test(formData.billingContactName)) {
        errors.billingContactName =
          "Name should not contain numbers or special characters.";
      }

      if (!formData.billingContactEmail?.trim()) {
        errors.billingContactEmail = "Billing email is required";
      } else {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.billingContactEmail)) {
          errors.billingContactEmail =
            "Please enter a valid billing email address.";
        }
      }

      const billingPhone = String(formData.billingContactPhone || "").trim();
      const phoneRegex = /^[6-9]\d{9}$/;
      if (!billingPhone) {
        errors.billingContactPhone = "Billing phone number is required";
      } else if (!phoneRegex.test(billingPhone)) {
        errors.billingContactPhone =
          "Please enter a valid 10-digit Indian phone number.";
      }
    }

    setValidationErrors(errors);

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  };

  const handleInputChange = (field: keyof AppFormData, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (
      [
        "primaryContactName",
        "primaryContactEmail",
        "primaryContactPhone",
        "primaryContactRole",
      ].includes(field)
    ) {
      setIsPrimaryContactSameAsBilling(false);
    }
  };

  const handleAddressFieldChange = (field: string, value: string) => {
    setFormData((prev) => {
      const newAddressFields = { ...prev.hqAddressFields, [field]: value };
      return {
        ...prev,
        hqAddressFields: newAddressFields,
        hqAddress: combineAddress(newAddressFields),
      };
    });
  };

  const handlePrimaryContactSameAsBilling = (checked: boolean) => {
    if (checked) {
      const primaryPhone = String(formData.primaryContactPhone || "").trim();
      if (!primaryPhone) {
        toast.warning(
          "Primary contact does not have a contact number. Please update the contact number from the Users list first."
        );
        setIsPrimaryContactSameAsBilling(false);
        return;
      }

      setIsPrimaryContactSameAsBilling(true);

      // Overwrite billing contact fields with primary contact details
      setFormData((prev) => ({
        ...prev,
        billingContactName: prev.primaryContactName || "",
        billingContactEmail: prev.primaryContactEmail || "",
        billingContactPhone: prev.primaryContactPhone || "",
        billingContactRole: prev.primaryContactRole || "",
      }));

      // Clear any prior billing contact validation errors
      setValidationErrors((prev) => ({
        ...prev,
        billingContactName: null,
        billingContactEmail: null,
        billingContactPhone: null,
      }));
    } else {
      setIsPrimaryContactSameAsBilling(false);
    }
    setIsPrimaryContactSameAsBilling(checked);

    // NA-2833: do NOT copy billing values into the primary fields. Primary
    // Contact is the registered admin user and Save sends these fields as the
    // user's name / business email (login) / phone — copying here overwrote the
    // admin account. The Primary Contact section now *displays* the billing
    // details while this is ticked (see shownPrimaryContact).
  };

  // NA-2833: what the Primary Contact section shows. When "Same as billing
  // contact" is ticked it shows the billing contact (incl. the billing phone),
  // computed at render so it is always in step with the billing fields.
  const shownPrimaryContact = isPrimaryContactSameAsBilling
    ? {
      name: formData.billingContactName || formData.primaryContactName,
      email: formData.billingContactEmail || formData.primaryContactEmail,
      phone: formData.billingContactPhone || formData.primaryContactPhone,
      role: formData.primaryContactRole,
    }
    : {
      name: formData.primaryContactName,
      email: formData.primaryContactEmail,
      phone: formData.primaryContactPhone,
      role: formData.primaryContactRole,
    };

  const handleSave = async () => {
    // Run validation

    const { isValid, errors } = validateForm();

    if (!isValid) {
      // NA-2971: Save is also reached from the header (logo / name), far
      // from e.g. the Billing Contact card, so a bare "Billing phone number
      // is required" looked unrelated to what the user changed. Say which
      // section blocks the save, how many fields, and bring it into view.
      const entries = Object.entries(errors);
      const [firstKey, firstMessage] = entries[0];
      const section = firstKey.startsWith("billingContact")
        ? "Billing Contact"
        : firstKey.startsWith("primaryContact")
          ? "Primary Contact"
          : ["state", "country", "postalCode", "city", "street", "hqAddress"].includes(firstKey)
            ? "Headquarters Address"
            : "Organization Details";
      const more = entries.length - 1;
      toast.error(
        `Profile not saved. ${section}: ${firstMessage}` +
        (more > 0 ? ` (and ${more} more field${more > 1 ? "s" : ""} to fix)` : ""),
      );
      setIsProfileEditing(true);
      if (typeof window === "undefined") return;
      window.requestAnimationFrame(() => {
        const target = Array.from(document.querySelectorAll("p")).find(
          (el) => el.textContent?.trim() === firstMessage,
        );
        target?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
      return;
    }
    const isLogoRemoved = formData.logoPreviewBase64 === "";

    const updatedFormData = {
      ...formData,
      hqAddress: combineAddress(formData.hqAddressFields),
      logo: isLogoRemoved ? null : formData.logo,
      logoPreviewBase64: isLogoRemoved
        ? ""
        : formData.logoPreviewBase64,
      is_new_image_uploaded: newImageUpload,
    };

    try {
      const result = await updateContactInfo(updatedFormData);
      triggerRefresh("orgsettings");
      toast.success("Organization Profile Updated Successfully");

      await refreshOrganizationData();

      setIsProfileEditing(false);
      setIsPrimaryContactSameAsBilling(false);
      setNewImageUpload(false);
      setValidationErrors({});
      onSaved?.();
    } catch (error: any) {
      toast.error(error?.message || "Failed to update organization profile");
    }
  };

  const handleCancel = () => {
    setIsProfileEditing(false);
    setIsPrimaryContactSameAsBilling(false);
    setValidationErrors({});
    refreshOrganizationData();
  };

  const handleHeaderSave = async () => {
    const isLogoRemoved = formData.logoPreviewBase64 === "";

    const updatedFormData = {
      ...formData,
      hqAddress: combineAddress(formData.hqAddressFields),
      logo: isLogoRemoved ? null : formData.logo,
      logoPreviewBase64: isLogoRemoved
        ? ""
        : formData.logoPreviewBase64,
      is_new_image_uploaded: newImageUpload,
    };

    try {
      await updateContactInfo(updatedFormData);
      triggerRefresh("orgsettings");
      toast.success("Organization Profile Updated Successfully");

      await refreshOrganizationData();

      setIsHeaderEditing(false);
      setNewImageUpload(false);
    } catch (error: any) {
      toast.error(error?.message || "Failed to update organization profile");
    }
  };

  const handleHeaderCancel = () => {
    setIsHeaderEditing(false);
    setNewImageUpload(false);
    refreshOrganizationData();
  };

  const handleAddNewCurrency = () => {
    setShowAddCurrencyDialog(true);
  };

  const handleCurrencyFormChange = (field: string, value: string) => {
    setCurrencyForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveAndSelectCurrency = () => {
    if (!currencyForm.code || !currencyForm.symbol || !currencyForm.name) {
      toast.error("Please fill in all required fields");
      return;
    }
    const newCurrency: Currency = {
      code: currencyForm.code,
      symbol: currencyForm.symbol,
      name: currencyForm.name,
      decimalPlaces: parseInt(currencyForm.decimalPlaces),
      format: currencyForm.format,
      label: `${currencyForm.code} - ${currencyForm.name}`,
    };
    setCurrencies((prev) => [...prev, newCurrency]);
    setFormData((prev) => ({ ...prev, baseCurrency: newCurrency.code }));
    setCurrencyForm({
      code: null,
      symbol: null,
      name: null,
      decimalPlaces: "2",
      format: "1,234.56",
    });
    setShowAddCurrencyDialog(false);
    toast.success("Currency Added Successfully", {
      description: `${newCurrency.code} - ${newCurrency.name} has been added and selected.`,
      duration: 4000,
    });
  };

  const handleCancelCurrency = () => {
    setCurrencyForm({
      code: null,
      symbol: null,
      name: null,
      decimalPlaces: "2",
      format: "1,234.56",
    });
    setShowAddCurrencyDialog(false);
  };

  const handleCurrencyChange = (value: string) => {
    if (value === "ADD_NEW_CURRENCY") {
      handleAddNewCurrency();
    } else {
      handleInputChange("baseCurrency", value);
    }
  };

  const setFieldError = (field: string, error: string | null) => {
    setValidationErrors((prev) => ({
      ...prev,
      [field]: error,
    }));
  };

  // This is GLOBAL refresh key
  const [refreshKey, setRefreshKey] = useState(0);

  const triggerRefresh2 = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <>
      <RoutePermissionGuard
        moduleName="Organization Setting"
        submoduleName={activeTabPermission}
      >
        {loading ? (
          <>
            <Loader fullPage />
          </>
        ) : (
          <>
            {/* Modern Hero Header */}
            {!embed && (
            <Header
              isEditing={isHeaderEditing}
              isHeaderEditing={isHeaderEditing}
              setIsEditing={setIsHeaderEditing}
              setIsHeaderEditing={setIsHeaderEditing}
              formData={formData}
              handleSave={handleHeaderSave}
              handleCancel={handleHeaderCancel}
              onLogoChange={(value) =>
                handleInputChange("logoPreviewBase64", value)
              }
              onUploadStatusChange={setNewImageUpload}
              currencies={currencies}
              currencyForm={currencyForm}
              showAddCurrencyDialog={showAddCurrencyDialog}
              handleCurrencyFormChange={handleCurrencyFormChange}
              handleSaveAndSelectCurrency={handleSaveAndSelectCurrency}
              handleCancelCurrency={handleCancelCurrency}
              handleCurrencyChange={handleCurrencyChange}
              isPrimaryContactSameAsBilling={isPrimaryContactSameAsBilling}
              handlePrimaryContactSameAsBilling={
                handlePrimaryContactSameAsBilling
              }
              onEditProfile={() => {
                setIsHeaderEditing(true);
              }}
            />
            )}
            <div>
              <div
                className={
                  embed
                    ? "bg-background text-foreground"
                    : " border-1 rounded-b-[10px max-w-7xl xl:max-w-[1600px] 2xl:max-w-[1800px] mx-auto px-6 -mt-8 relative z-10 bg-background text-foreground"
                }
              >
                {/* <div className="max-w-7xl mx-auto px-6 -mt-8 relative z-10"> */}
                {/* Enhanced Stats Dashboard */}
                {!embed && (
                <Counts
                  refresh={refreshKey}
                />
                )}
                {/* Modern Tabs Navigation */}
                <Tabs
                  value={activeTab}
                  onValueChange={(val) => {
                    router.push(`?tab=${val}`);
                  }}
                  className="space-y-6"
                >
                  {!embed && <NavBar />}
                  {hasViewAccess("Organization Setting", "Profile") && (
                    <TabsContent
                      value="profile"
                      className="space-y-6 bg-background text-foreground"
                    >
                      <Card className={`  text-foreground bg-background/80 backdrop-blur-sm border-1 shadow-xl rounded-2xl overflow-hidden ${embed === "regional" ? "hidden" : ""}`}>
                        <CardHeader
                          className="max-xl:flex-wrap max-xl:gap-2 flex items-center justify-between 
 bg-gradient-to-r from-blue-500/10 to-indigo-500/5 
 border-b border-border/60 
 px-[21px] py-[10px]"
                        >
                          {/* LEFT */}
                          <CardTitle className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-blue-500/10 rounded-lg flex items-center justify-center">
                              <Building2 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                            </div>

                            <div className="leading-tight">
                              <h3 className="text-xl font-bold text-main">
                                Organization Profile
                              </h3>
                              <p className="text-sm text-sub">
                                Basic organization information and contact
                                details
                              </p>
                            </div>
                          </CardTitle>

                          {/* RIGHT */}
                            {embed === "regional" &&
                              hasEditAccess("Organization Setting", "Profile") && (
                                <div className="max-xl:flex-wrap flex gap-2">
                                  {isProfileEditing && (
                                    <CancelActionButton type="button" onClick={handleCancel}>
                                      Cancel
                                    </CancelActionButton>
                                  )}
                                  <Button
                                    type="button"
                                    size="sm"
                                    onClick={() =>
                                      isProfileEditing ? handleSave() : setIsProfileEditing(true)
                                    }
                                    className="h-9 flex items-center gap-2 rounded-lg shadow-sm
 bg-brand-primary text-white"
                                  >
                                    {isProfileEditing ? (
                                      <>
                                        <Save className="h-4 w-4" />
                                        Save Changes
                                      </>
                                    ) : (
                                      <>
                                        <Edit className="h-4 w-4" />
                                        Edit Profile
                                      </>
                                    )}
                                  </Button>
                                </div>
                              )}
                          <div className="max-xl:flex-wrap flex gap-2">
                            {isProfileEditing && (
                              <CancelActionButton type="button" onClick={handleCancel}>
                                Cancel
                              </CancelActionButton>
                            )}

                            {hasEditAccess(
                              "Organization Setting",
                              "Profile"
                            ) && (
                                <Button
                                  type="button"
                                  size="sm"
                                  onClick={() =>
                                    isProfileEditing ? handleSave() : setIsProfileEditing(true)
                                  }
                                  className="h-9 flex items-center gap-2 rounded-lg shadow-sm
 bg-brand-primary text-white"
                                >
                                  {isProfileEditing ? (
                                    <>
                                      <Save className="h-4 w-4" />
                                      Save Changes
                                    </>
                                  ) : (
                                    <>
                                      <Edit className="h-4 w-4" />
                                      Edit Profile
                                    </>
                                  )}
                                </Button>
                              )}

                            {isProfileEditing && (
                              <Badge className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 px-3 py-1 flex items-center gap-1 whitespace-nowrap">
                                <Edit className="h-3 w-3" />
                                Editing Mode
                              </Badge>

                            )}
                          </div>
                        </CardHeader>
                        <CardContent className="p-5 pt-0.5">
                          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-1">
                            <div className="space-y-2">
                              <Label className="text-sm font-semibold text-main flex items-center gap-2">
                                <Building2 className="h-4 w-4" />
                                Organization Name
                                {isProfileEditing && (
                                  <RequiredMark />
                                )}
                              </Label>

                              <div className="px-1 py-2 pl-6">
                                <span className="text-sub font-medium">
                                  {formData.organizationName || (
                                    <span className="text-gray-400 italic">
                                      Not specified
                                    </span>
                                  )}
                                </span>
                              </div>

                              {validationErrors.organizationName && (
                                <div className="text-sm text-red-600 dark:text-red-400 mt-1 pl-6">
                                  {validationErrors.organizationName}
                                </div>
                              )}
                            </div>

                            <div className="space-y-2">
                              <Label className="text-sm font-semibold text-main flex items-center gap-2">
                                <Briefcase className="h-4 w-4" />
                                Industry Type
                                {isProfileEditing && (
                                  <RequiredMark />
                                )}
                              </Label>

                              {isProfileEditing ? (
                                <div className="px-1 py-2 pl-6">
                                  <span className="text-sub font-medium">
                                    {formData.industryType || (
                                      <span className="text-gray-400 italic">
                                        Not specified
                                      </span>
                                    )}
                                  </span>
                                </div>
                              ) : (
                                <div className="px-1 py-2 pl-6">
                                  {" "}
                                  {/* <-- added pl-6 here */}
                                  <span className="text-sub font-medium">
                                    {formData.industryType || (
                                      <span className="text-gray-400 italic">
                                        Not specified
                                      </span>
                                    )}
                                  </span>
                                </div>
                              )}

                              {validationErrors.industryType && (
                                <div className="text-sm text-red-600 dark:text-red-400 mt-1 pl-6">
                                  {" "}
                                  {/* <-- added pl-6 here */}
                                  {validationErrors.industryType}
                                </div>
                              )}
                            </div>

                            <div className="space-y-2">
                              <Label className="text-sm font-semibold text-main flex items-center gap-2">
                                <Hash className="h-4 w-4" />
                                GST Number
                                {/* {isProfileEditing && (
                                
                                // <span className="text-red-500">*</span>
                              )} */}
                              </Label>

                              {isProfileEditing ? (

                                <Input
                                  type="text"
                                  value={formData.gstNumber || ""}
                                  maxLength={15}
                                  onChange={(e) => {
                                    const value = e.target.value.toUpperCase().trim();
                                    handleInputChange("gstNumber", value);

                                    const gstRegex =
                                      /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

                                    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

                                    if (
                                      value &&
                                      !gstRegex.test(value) &&
                                      !panRegex.test(value)
                                    ) {
                                      setFieldError(
                                        "gstNumber",
                                        "Enter a valid GSTIN (e.g., 27ABCDE1234F1Z5) or PAN (e.g., ABCDE1234F)"
                                      );
                                    } else {
                                      setFieldError("gstNumber", null);
                                    }
                                  }}
                                  disabled={!isProfileEditing}
                                  placeholder="Enter GSTIN or PAN"
                                  className="h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
                                />

                              ) : (
                                <div className="px-1 py-2 pl-6">
                                  <span className="text-sub font-medium">
                                    {formData.gstNumber || (
                                      <span className="text-gray-400 italic">
                                        Not specified
                                      </span>
                                    )}
                                  </span>
                                </div>
                              )}

                              {validationErrors.gstNumber && (
                                <div className="text-sm text-red-600 dark:text-red-400 mt-1 pl-6">
                                  {" "}
                                  {validationErrors.gstNumber}
                                </div>
                              )}
                            </div>

                            <div className="space-y-2 md:col-span-2 xl:col-span-3 mt-2">
                              <Label className="text-sm font-semibold text-main flex items-center gap-2">
                                <MapPin className="h-4 w-4" />
                                Headquarters Address
                                {isProfileEditing && (
                                  <RequiredMark />
                                )}
                              </Label>
                              {isProfileEditing ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                                  <div className="space-y-2 xl:col-span-3">
                                    <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                      Street Address
                                    </Label>
                                    <Textarea
                                      value={
                                        formData.hqAddressFields?.street || ""
                                      }
                                      onChange={(e) =>
                                        handleAddressFieldChange(
                                          "street",
                                          e.target.value
                                        )
                                      }
                                      disabled={!isProfileEditing}
                                      placeholder="123 Main Street, Suite 400"
                                      className="h-24 border border-border focus:border-primary focus:ring-1 focus:ring-primary rounded-md"
                                    />
                                  </div>

                                  <div className="space-y-2 xl:col-span-2">
                                    <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                      Landmark
                                    </Label>
                                    <Input
                                      type="text"
                                      value={
                                        formData.hqAddressFields?.landmark || ""
                                      }
                                      onChange={(e) =>
                                        handleAddressFieldChange(
                                          "landmark",
                                          e.target.value
                                        )
                                      }
                                      disabled={!isProfileEditing}
                                      placeholder="Near Central Park (Optional)"
                                      className="h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
                                    />
                                  </div>
                                  <div className="space-y-2">
                                    <div className="flex items-center gap-1">
                                      <Label
                                        htmlFor="vendor_pincode"
                                        className="text-sm font-medium"
                                      >
                                        Postal Code
                                      </Label>

                                    </div>

                                    <Input
                                      type="text"
                                      value={
                                        formData.hqAddressFields?.postalCode ||
                                        ""
                                      }
                                      maxLength={6} // <-- Restrict input length
                                      onChange={(e) => {
                                        const value = e.target.value.replace(
                                          /\D/g,
                                          ""
                                        ); // Allow only numbers

                                        handleAddressFieldChange(
                                          "postalCode",
                                          value
                                        );

                                        const pinRegex = /^[1-9][0-9]{5}$/;
                                        if (value && !pinRegex.test(value)) {
                                          setFieldError(
                                            "postalCode",
                                            "Please enter a valid 6-digit pincode."
                                          );
                                        } else {
                                          setFieldError("postalCode", null);
                                          //   // if (value && pinRegex.test(value)) {
                                          //   //   fetchCityAndStateByPincode(value)
                                          //   //     .then((data) => {
                                          //   //       if (
                                          //   //         data &&
                                          //   //         data.city &&
                                          //   //         data.state
                                          //   //       ) {
                                          //   //         handleAddressFieldChange(
                                          //   //           "city",
                                          //   //           data.city
                                          //   //         );
                                          //   //         handleAddressFieldChange(
                                          //   //           "state",
                                          //   //           data.state
                                          //   //         );
                                          //   //       }
                                          //   //     })
                                          //   //     .catch((error) => {
                                          //   //       console.error(
                                          //   //         "Error fetching city/state:",
                                          //   //         error
                                          //   //       );
                                          //   //       toast.error(
                                          //   //         "Failed to fetch location details"
                                          //   //       );
                                          //   //     });
                                          //   // }
                                        }
                                      }}
                                      disabled={!isProfileEditing}
                                      placeholder="700001"
                                      className="h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
                                    />
                                    {validationErrors.postalCode && (
                                      <div className="text-sm text-red-600 dark:text-red-400 mt-1">
                                        {validationErrors.postalCode}
                                      </div>
                                    )}
                                  </div>
                                  <div className="space-y-2">
                                    <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                      City
                                    </Label>
                                    <Input
                                      type="text"
                                      value={
                                        formData.hqAddressFields?.city || ""
                                      }
                                      onChange={(e) =>
                                        handleAddressFieldChange(
                                          "city",
                                          e.target.value
                                        )
                                      }
                                      disabled={!isProfileEditing}
                                      placeholder="Please enter your city"
                                      className="h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
                                    />
                                  </div>
                                  <div className="space-y-2">
                                    <Label className="text-sm font-semibold text-main flex items-center gap-2">
                                      <MapPin className="h-4 w-4" />
                                      State
                                    </Label>
                                    {isProfileEditing ? (

                                      <ShadCNSelect
                                        value={
                                          formData.hqAddressFields?.state
                                            ? {
                                              value:
                                                formData.hqAddressFields
                                                  .state,
                                              label:
                                                formData.hqAddressFields
                                                  .state,
                                            }
                                            : null
                                        }
                                        onChange={(option: any) => {
                                          handleAddressFieldChange(
                                            "state",
                                            option?.value || ""
                                          );

                                          setValidationErrors((prev) => ({
                                            ...prev,
                                            state: null,
                                          }));
                                        }}
                                        options={INDIAN_STATES.map((state) => ({
                                          value: state,
                                          label: state,
                                        }))}
                                        placeholder="Select state"
                                        isDisabled={!isProfileEditing} // ✅ keep your logic
                                        multi={false}
                                        creatable={false}
                                      />
                                    ) : (
                                      <div className="px-1 py-2 pl-6">
                                        <span className="text-sub font-medium">
                                          {formData.hqAddressFields?.state || (
                                            <span className="text-gray-400 italic">
                                              Not specified
                                            </span>
                                          )}
                                        </span>
                                      </div>
                                    )}
                                    {validationErrors.state && (
                                      <div className="text-sm text-red-600 dark:text-red-400 mt-1">
                                        {validationErrors.state}
                                      </div>
                                    )}
                                  </div>
                                  <div className="space-y-2">
                                    <Label className="text-sm font-semibold text-main flex items-center gap-2">
                                      <Globe className="h-4 w-4" />
                                      Country
                                    </Label>
                                    {isProfileEditing ? (

                                      <ShadCNSelect
                                        value={
                                          formData.hqAddressFields?.country
                                            ? {
                                              value:
                                                formData.hqAddressFields
                                                  .country,
                                              label:
                                                COUNTRYIES.find(
                                                  (c) =>
                                                    c.value ===
                                                    formData.hqAddressFields
                                                      .country
                                                )?.label ||
                                                formData.hqAddressFields
                                                  .country,
                                            }
                                            : null
                                        }
                                        onChange={(option: any) => {
                                          handleAddressFieldChange(
                                            "country",
                                            option?.value || ""
                                          );

                                          setValidationErrors((prev) => ({
                                            ...prev,
                                            country: null,
                                          }));
                                        }}
                                        options={COUNTRYIES.map((country) => ({
                                          value: country.value,
                                          label: country.label,
                                        }))}
                                        placeholder="Select country"
                                        isDisabled={!isProfileEditing}
                                        multi={false}
                                        creatable={false}
                                      />
                                    ) : (
                                      <div className="px-1 py-2">
                                        <span className="text-sub font-medium">
                                          {formData.hqAddressFields?.state ? (
                                            formData.hqAddressFields.state
                                          ) : (
                                            <span className="text-gray-400 italic">
                                              Not specified
                                            </span>
                                          )}
                                        </span>
                                      </div>
                                    )}
                                    {validationErrors.country && (
                                      <div className="text-sm text-red-600 dark:text-red-400 mt-1">
                                        {validationErrors.country}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              ) : (
                                <div className="px-1 py-2 pl-6">
                                  <div className="text-sub font-medium">
                                    {combineAddress(
                                      formData.hqAddressFields
                                    ) || (
                                        <span className="text-gray-400 italic">
                                          Not specified
                                        </span>
                                      )}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                      <Card className={`bg-background/80 backdrop-blur-sm border-1 shadow-xl rounded-2xl overflow-hidden ${embed === "regional" ? "hidden" : ""}`}>
                        <CardHeader
                          className="max-xl:flex-wrap max-xl:gap-2 flex items-center justify-between 
 bg-gradient-to-r from-purple-500/10 to-pink-500/5 
 border-b border-border/60 
 px-[21px] py-[10px]"
                        >
                          {/* LEFT */}
                          <CardTitle className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-purple-500/10 rounded-lg flex items-center justify-center">
                              <User className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                            </div>

                            <div className="leading-tight">
                              <h3 className="text-xl font-bold text-main">
                                Primary Contact
                              </h3>
                              <p className="text-sm text-sub">
                                Main point of contact for the organization
                              </p>
                            </div>
                          </CardTitle>

                          {/* RIGHT */}
                          <div className="flex items-center gap-2">
                            {isProfileEditing ? (
                              <>
                                <div className="flex items-center gap-2">
                                  <Checkbox
                                    id="sameAsBilling"
                                    checked={isPrimaryContactSameAsBilling}
                                    onCheckedChange={
                                      handlePrimaryContactSameAsBilling
                                    }
                                    className="data-[state=checked]:bg-brand-primary data-[state=checked]:border-brand-primary"
                                  />
                                  <Label
                                    htmlFor="sameAsBilling"
                                    className="text-sm font-medium text-main cursor-pointer"
                                  >
                                    Use as billing contact
                                  </Label>
                                </div>

                                <Badge className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 px-3 py-1 flex items-center gap-1 whitespace-nowrap">
                                  <Edit className="h-3 w-3" />
                                  Editing Mode
                                </Badge>
                              </>
                            ) : (
                              isPrimaryContactSameAsBilling && (
                                <Badge className="bg-brand-primary px-3 py-1 flex items-center gap-1 whitespace-nowrap">
                                  <CheckCircle2 className="h-3 w-3" />
                                  Used as Billing Contact
                                </Badge>
                              )
                            )}
                          </div>
                        </CardHeader>
                        <CardContent className="p-5 pt-0.5">
                          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                            <div className="space-y-2">
                              <Label className="text-sm font-semibold text-main flex items-center gap-2">
                                <User className="h-4 w-4" />
                                Contact Name
                                {isProfileEditing && (
                                  <RequiredMark />
                                )}
                              </Label>
                              {isProfileEditing && !isPrimaryContactSameAsBilling ? (
                                <div className="px-1 py-2 pl-6">
                                  <span className="text-sub font-medium">
                                    {shownPrimaryContact.name || (
                                      <span className="text-gray-400 italic">
                                        Not specified
                                      </span>
                                    )}
                                  </span>
                                </div>
                              ) : (
                                <div className="px-1 py-2 pl-6">
                                  <span className="text-sub font-medium">
                                    {shownPrimaryContact.name || (
                                      <span className="text-gray-400 italic">
                                        Not specified
                                      </span>
                                    )}
                                  </span>
                                </div>
                              )}

                              {validationErrors.primaryContactName && (
                                <div className="text-sm text-red-600 dark:text-red-400 mt-1">
                                  {validationErrors.primaryContactName}
                                </div>
                              )}
                            </div>
                            <div className="space-y-2">
                              <Label className="text-sm font-semibold text-main flex items-center gap-2">
                                <Mail className="h-4 w-4" />
                                Email Address
                                {isProfileEditing && (
                                  <RequiredMark />
                                )}
                              </Label>
                              {isProfileEditing && !isPrimaryContactSameAsBilling ? (
                                <div className="px-1 py-2 pl-6">
                                  <span className="text-sub font-medium">
                                    {shownPrimaryContact.email || (
                                      <span className="text-gray-400 italic">
                                        Not specified
                                      </span>
                                    )}
                                  </span>
                                </div>
                              ) : (
                                <div className="px-1 py-2 pl-6">
                                  <span className="text-sub font-medium">
                                    {shownPrimaryContact.email || (
                                      <span className="text-gray-400 italic">
                                        Not specified
                                      </span>
                                    )}
                                  </span>
                                </div>
                              )}

                              {validationErrors.primaryContactEmail && (
                                <div className="text-sm text-red-600 dark:text-red-400 mt-1">
                                  {validationErrors.primaryContactEmail}
                                </div>
                              )}
                            </div>
                            <div className="space-y-2">
                              <Label className="text-sm font-semibold text-main flex items-center gap-2">
                                <Phone className="h-4 w-4" />
                                Phone Number
                              </Label>
                              {isProfileEditing && !isPrimaryContactSameAsBilling ? (
                                <div className="px-1 py-2 pl-6">
                                  <span className="text-sub font-medium">
                                    {shownPrimaryContact.phone || (
                                      <span className="text-gray-400 italic">
                                        Not specified
                                      </span>
                                    )}
                                  </span>
                                </div>
                              ) : (
                                <div className="px-1 py-2 pl-6">
                                  <span className="text-sub font-medium">
                                    {shownPrimaryContact.phone ? (
                                      shownPrimaryContact.phone
                                    ) : (
                                      <span className="text-gray-400 italic">
                                        Not specified
                                      </span>
                                    )}
                                  </span>
                                </div>
                              )}

                              {validationErrors.primaryContactPhone && (
                                <div className="text-sm text-red-600 dark:text-red-400 mt-1">
                                  {validationErrors.primaryContactPhone}
                                </div>
                              )}
                            </div>
                            <div className="space-y-2">
                              <Label className="text-sm font-semibold text-main flex items-center gap-2">
                                <Briefcase className="h-4 w-4" />
                                Role
                              </Label>

                              {isProfileEditing && !isPrimaryContactSameAsBilling ? (
                                <div className="px-1 py-2 pl-6">
                                  <span className="text-sub font-medium">
                                    {shownPrimaryContact.role ||
                                      shownPrimaryContact.role}
                                  </span>
                                </div>
                              ) : (
                                <div className="px-1 py-2 pl-6">
                                  <span className="text-sub font-medium">
                                    {shownPrimaryContact.role || (
                                      <span className="text-gray-400 italic">
                                        Not specified
                                      </span>
                                    )}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                      {(!isProfileEditing || !isPrimaryContactSameAsBilling) && (
                        <Card className={`bg-background/80 backdrop-blur-sm border-1 shadow-xl rounded-2xl overflow-hidden ${embed === "regional" ? "hidden" : ""}`}>
                          <CardHeader
                            className="flex items-center justify-between 
 bg-gradient-to-r from-orange-500/10 to-amber-500/5 
 border-b border-border/60 
 px-[21px] py-[10px]"
                          >
                            <CardTitle className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-orange-500/10 rounded-lg flex items-center justify-center">
                                <IndianRupee className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                              </div>

                              <div className="leading-tight">
                                <h3 className="text-xl font-bold text-main">
                                  Billing Contact
                                </h3>
                                <p className="text-sm text-sub">
                                  Billing and financial contact information
                                </p>
                              </div>
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="p-5 pt-0.5">
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                              {/* Contact Name */}
                              <div className="space-y-2">
                                <Label className="text-sm font-semibold text-main flex items-center gap-2">
                                  <User className="h-4 w-4" />
                                  Contact Name
                                  {isProfileEditing && (
                                    <RequiredMark />
                                  )}
                                </Label>
                                {isProfileEditing ? (
                                  <Input
                                    type="text"
                                    value={formData.billingContactName || ""}
                                    onChange={(e) => {
                                      const value = e.target.value;
                                      handleInputChange(
                                        "billingContactName",
                                        value
                                      ); // always update state
                                      const nameRegex = /^[A-Za-z\s.'-]*$/;
                                      if (value && !nameRegex.test(value)) {
                                        setFieldError(
                                          "billingContactName",
                                          "Name should not contain numbers or special characters."
                                        );
                                      } else {
                                        setFieldError(
                                          "billingContactName",
                                          null
                                        );
                                      }
                                    }}
                                    disabled={!isProfileEditing}
                                    placeholder="Enter billing contact name"
                                    className="h-9 border border-border focus:border-orange-500 focus:ring-1 focus:ring-primary"
                                  />
                                ) : (
                                  <div className="px-1 py-2 pl-6">
                                    <span className="text-sub font-medium">
                                      {formData.billingContactName || (
                                        <span className="text-gray-400 italic">
                                          Not specified
                                        </span>
                                      )}
                                    </span>
                                  </div>
                                )}
                                {validationErrors.billingContactName && (
                                  <div className="text-sm text-red-600 dark:text-red-400 mt-1">
                                    {validationErrors.billingContactName}
                                  </div>
                                )}
                              </div>

                              {/* Email */}
                              <div className="space-y-2">
                                <Label className="text-sm font-semibold text-main flex items-center gap-2">
                                  <Mail className="h-4 w-4" />
                                  Email Address
                                  {isProfileEditing && (
                                    <RequiredMark />
                                  )}
                                </Label>
                                {isProfileEditing ? (
                                  <Input
                                    type="email"
                                    value={formData.billingContactEmail || ""}
                                    onChange={(e) => {
                                      const value = e.target.value;
                                      handleInputChange(
                                        "billingContactEmail",
                                        value
                                      ); // always update state
                                      const emailRegex =
                                        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                                      if (value && !emailRegex.test(value)) {
                                        setFieldError(
                                          "billingContactEmail",
                                          "Please enter a valid email address."
                                        );
                                      } else {
                                        setFieldError(
                                          "billingContactEmail",
                                          null
                                        );
                                      }
                                    }}
                                    disabled={!isProfileEditing}
                                    placeholder="billing@company.com"
                                    className="h-9 border border-border focus:border-orange-500 focus:ring-1 focus:ring-primary"
                                  />
                                ) : (
                                  <div className="px-1 py-2 pl-6">
                                    <span className="text-sub font-medium">
                                      {formData.billingContactEmail || (
                                        <span className="text-gray-400 italic">
                                          Not specified
                                        </span>
                                      )}
                                    </span>
                                  </div>
                                )}
                                {validationErrors.billingContactEmail && (
                                  <div className="text-sm text-red-600 dark:text-red-400 mt-1">
                                    {validationErrors.billingContactEmail}
                                  </div>
                                )}
                              </div>

                              {/* Phone Number */}
                              <div className="space-y-2">
                                <Label className="text-sm font-semibold text-main flex items-center gap-2">
                                  <Phone className="h-4 w-4" />
                                  Phone Number
                                  {isProfileEditing && (
                                    <RequiredMark />
                                  )}
                                </Label>

                                {isProfileEditing ? (
                                  <Input
                                    type="text"
                                    value={formData.billingContactPhone || ""}
                                    maxLength={10} // ✅ Restrict to 10 digits
                                    onChange={(e) => {
                                      const value = e.target.value.replace(
                                        /\D/g,
                                        ""
                                      ); // ✅ Only numbers allowed
                                      handleInputChange(
                                        "billingContactPhone",
                                        value
                                      );

                                      const phoneRegex = /^[6-9]\d{9}$/; // ✅ Indian mobile format
                                      if (value && !phoneRegex.test(value)) {
                                        setFieldError(
                                          "billingContactPhone",
                                          "Please enter a valid 10-digit Indian phone number."
                                        );
                                      } else {
                                        setFieldError(
                                          "billingContactPhone",
                                          null
                                        );
                                      }
                                    }}
                                    disabled={!isProfileEditing}
                                    placeholder="please enter phone number"
                                    className="h-9 border border-border focus:border-orange-500 focus:ring-1 focus:ring-primary"
                                  />
                                ) : (
                                  <div className="px-1 py-2 pl-6">
                                    <span className="text-sub font-medium">
                                      {formData.billingContactPhone ? (
                                        formData.billingContactPhone
                                      ) : (
                                        <span className="text-gray-400 italic">
                                          Not specified
                                        </span>
                                      )}
                                    </span>
                                  </div>
                                )}

                                {validationErrors.billingContactPhone && (
                                  <div className="text-sm text-red-600 dark:text-red-400 mt-1">
                                    {validationErrors.billingContactPhone}
                                  </div>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      )}

                      <Card className={`bg-background/80 backdrop-blur-sm border-1 shadow-xl rounded-2xl overflow-hidden ${embed === "profile" ? "hidden" : ""}`}>
                        <CardHeader
                          className="flex items-center justify-between 
 bg-gradient-to-r from-emerald-500/10 to-green-500/5 
 border-b border-border/60 
 px-[21px] py-[10px]"
                        >
                          <div className="max-xl:flex-wrap max-xl:gap-2 flex items-center justify-between w-full">
                            {/* LEFT */}
                            <CardTitle className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-emerald-500/10 rounded-lg flex items-center justify-center">
                                <Settings className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                              </div>

                              <div className="leading-tight">
                                <h3 className="text-xl font-bold text-main">
                                  Business Configuration
                                </h3>
                                <p className="text-sm text-sub">
                                  Financial and operational settings
                                </p>
                              </div>
                            </CardTitle>

                            {/* RIGHT */}
                            {isProfileEditing && (
                              <Badge className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 px-3 py-1 flex items-center gap-1 whitespace-nowrap">
                                <Edit className="h-3 w-3" />
                                Editing Mode
                              </Badge>
                            )}
                          </div>
                        </CardHeader>

                        <CardContent className="p-5 pt-0.5">
                          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                            <div className="space-y-2">
                              <Label className="text-sm font-semibold text-main flex items-center gap-2">
                                <Calendar1 className="h-4 w-4" />
                                Financial Year
                              </Label>
                              {isProfileEditing ? (


                                <ShadCNSelect
                                  value={
                                    formData.financialYear
                                      ? {
                                        value: formData.financialYear,
                                        label:
                                          formData.financialYear ===
                                            "April-March"
                                            ? "April - March"
                                            : "January - December",
                                      }
                                      : null
                                  }
                                  onChange={(option: any) =>
                                    handleInputChange(
                                      "financialYear",
                                      option?.value || ""
                                    )
                                  }
                                  options={[
                                    {
                                      value: "April-March",
                                      label: "April - March",
                                    },
                                    {
                                      value: "January-December",
                                      label: "January - December",
                                    },
                                  ]}
                                  placeholder="Select financial year"
                                  isDisabled={!isProfileEditing}
                                  multi={false}
                                  creatable={false}
                                />
                              ) : (
                                <div className="px-1 py-2 pl-6">
                                  <span className="text-sub font-medium">
                                    {formData.financialYear || (
                                      <span className="text-gray-400 italic">
                                        Not specified
                                      </span>
                                    )}
                                  </span>
                                </div>
                              )}
                            </div>
                            <div className="space-y-2">
                              <Label className="text-sm font-semibold text-main flex items-center gap-2">
                                <IndianRupee className="h-4 w-4" />
                                Base Currency
                              </Label>
                              {isProfileEditing ? (


                                <ShadCNSelect
                                  value={
                                    formData.baseCurrency
                                      ? {
                                        value: formData.baseCurrency,
                                        label: formData.baseCurrency,
                                      }
                                      : null
                                  }
                                  onChange={(option: any) =>
                                    handleCurrencyChange(option?.value || "")
                                  }
                                  options={currencies.map((currency: any) => ({
                                    value: currency.code,
                                    label: currency.code,
                                  }))}
                                  placeholder="Select currency"
                                  isDisabled={!isProfileEditing}
                                  multi={false}
                                  creatable={false}
                                />
                              ) : (
                                <div className="px-1 py-2 pl-6">
                                  <span className="text-sub font-medium">
                                    {formData.baseCurrency || (
                                      <span className="text-gray-400 italic">
                                        Not specified
                                      </span>
                                    )}
                                  </span>
                                </div>
                              )}
                            </div>
                            <div className="space-y-2">
                              <Label className="text-sm font-semibold text-main flex items-center gap-2">
                                <Calendar1 className="h-4 w-4" />
                                Date Format
                              </Label>
                              {isProfileEditing ? (


                                <ShadCNSelect
                                  value={
                                    formData.dateFormat
                                      ? {
                                        value: formData.dateFormat,
                                        label: formData.dateFormat,
                                      }
                                      : null
                                  }
                                  onChange={(option: any) =>
                                    handleInputChange(
                                      "dateFormat",
                                      option?.value || ""
                                    )
                                  }
                                  options={DATE_FORMATS.map((format) => ({
                                    value: format.value,
                                    label: format.value,
                                  }))}
                                  placeholder="Select date format"
                                  isDisabled={!isProfileEditing}
                                  multi={false}
                                  creatable={false}
                                />
                              ) : (
                                <div className="px-1 py-2 pl-6">
                                  <span className="text-sub font-medium">
                                    {formData.dateFormat || (
                                      <span className="text-gray-400 italic">
                                        Not specified
                                      </span>
                                    )}
                                  </span>
                                </div>
                              )}
                            </div>
                            <div className="space-y-2">
                              <Label className="text-sm font-semibold text-main flex items-center gap-2">
                                <Clock className="h-4 w-4" />
                                Time Zone
                              </Label>
                              {isProfileEditing ? (

                                <ShadCNSelect
                                  value={
                                    formData.timeZone
                                      ? {
                                        value: formData.timeZone,
                                        label: formData.timeZone,
                                      }
                                      : null
                                  }
                                  onChange={(option: any) =>
                                    handleInputChange(
                                      "timeZone",
                                      option?.value || ""
                                    )
                                  }
                                  options={INDIAN_TIMEZONES.map((tz) => ({
                                    value: tz.value,
                                    label: tz.value,
                                  }))}
                                  placeholder="Select timezone"
                                  isDisabled={!isProfileEditing}
                                  multi={false}
                                  creatable={false}
                                />
                              ) : (
                                <div className="px-1 py-2 pl-6">
                                  <span className="text-sub font-medium">
                                    {formData.timeZone || (
                                      <span className="text-gray-400 italic">
                                        Not specified
                                      </span>
                                    )}
                                  </span>
                                </div>
                              )}
                            </div>

                          </div>
                        </CardContent>
                      </Card>
                    </TabsContent>
                  )}

                  {hasViewAccess("Organization Setting", "Branch") && (
                    <TabsContent value="branches" className="space-y-6">
                      <BranchTab refreshList2={triggerRefresh2} />
                    </TabsContent>
                  )}

                  {hasAnyViewAccess("Organization Setting", [
                    "Department",
                    "Designation",
                  ]) && (
                      <TabsContent value="departments" className="space-y-6">
                        <DeginationAndDepartment />
                      </TabsContent>
                    )}
                  {hasViewAccess("Organization Setting", "Subscription") && (
                    <TabsContent value="subscription" className="space-y-6">
                      <SubscriptionTab />
                    </TabsContent>
                  )}
                </Tabs>
              </div>
            </div>
          </>
        )}
      </RoutePermissionGuard>
    </>
  );
}

export default OrganizationProfile;


