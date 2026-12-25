"use client";
import { CancelActionButton } from "@/app/(common)/(components)/(models)/buttons";
import { setNewPassword } from "@/services/passwordApi";
import { useAuthStore } from "@/app/(auth)/store/authStore";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/app/(common)/(components)/(models)/avatar";
import { Badge } from "@/app/(common)/(components)/(models)/badge";
import { Button } from "@/app/(common)/(components)/(models)/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/app/(common)/(components)/(models)/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/app/(common)/(components)/(models)/dialog";
import { Input } from "@/app/(common)/(components)/(models)/input";
import { Label } from "@/app/(common)/(components)/(models)/label";
import Loader from "@/app/(common)/(components)/(models)/Loader";
import { Separator } from "@/app/(common)/(components)/(models)/separator";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/app/(common)/(components)/(models)/tabs";
import { useTheme } from "@/app/(common)/(components)/ThemeProvider";
import { useFormatters } from "@/app/(common)/org-settings/OrgSettingsContext";
import { saveThemePreference } from "@/lib/themePreference";
import {
  Ban,
  Briefcase,
  Building,
  Building2,
  Check,
  CheckCircle,
  Edit,
  Eye,
  EyeOff,
  Key,
  Mail,
  MapPin,
  Monitor,
  Moon,
  Paintbrush,
  Palette,
  Pencil,
  Phone,
  Save,
  Settings,
  Shield,
  Sun,
  User,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { fetchSingleUserDetails, updateUser } from "@/services/userDetailsApi";
import { uploadUserProfileImage } from "@/services/userApi";

import {
  departmentOption,
  fetchDepartmentsDropdown,
} from "@/services/departmentApi";
import {
  branchDropdownOptions,
  organizationBranches,
} from "@/services/branchApi";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/app/(common)/(components)/(models)/tooltip";
import { FileUploadTooltip } from "@/app/(common)/(components)/(models)/tooltips";
import {
  PROFILE_IMAGE_RULES,
  validateFile,
} from "@/shared/utils/imageValidator";
import { RoutePermissionGuard } from "@/app/permissions/RoutePermissionGuard";
import { useLoginUserStore } from "@/app/store/userStore";
import { actionEnums, hasModulePermission } from "@/app/utils/permissionUtils";
import { hasEditAccess } from "@/shared/utils/permissionChecks";
import { ShadCNSelect } from "@/app/(common)/(components)/(models)/dropdowns";
import { fetchDesignationsByDepartment } from "@/services/designationApi";
import { updateThemePreferences } from "./userProfileApi";
import { PhoneNumberInput } from "@/app/(common)/(components)/(models)/PhoneNumberInput";
import { themePresets } from "./constants";
import { RequiredMark } from "@/app/(common)/(components)/(models)/inputs";
import { MAX_TEXT_FIELD_LENGTH, nameError } from "@/shared/utils/nameValidation";

interface UserProfilePageProps {
  onBackToDashboard: () => void;
  onLogout?: () => void;
  onNavigateToSection?: (section: string) => void;
}

function UserProfilePage({

}: UserProfilePageProps) {

  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState("personal");

  // Local state for branch/department options so the component actually
  // re-renders when the dropdown data resolves. Previously these read the
  // module-level globals (organizationBranches / departmentOption) which are
  // mutated inside the fetch functions WITHOUT triggering a React re-render,
  // so the dropdowns "sometimes" stayed empty in edit mode (they only filled
  // in if an unrelated re-render happened after the fetch completed).
  const [branchOptions, setBranchOptions] = useState<any[]>(
    organizationBranches || [],
  );
  const [departmentOptions, setDepartmentOptions] = useState<any[]>(
    departmentOption || [],
  );

  useEffect(() => {
    // NOTE: this used to be guarded by `activeTab !== "personal"`, but the
    // Branch/Department fields live INSIDE the "personal" tab. That meant the
    // options never loaded while the user was on the tab that renders them —
    // you had to switch to "settings" and back before they appeared. Guard on
    // `isEditing` only, matching the designation loader below.
    if (isEditing) {
      const loadDropdowns = async () => {
        try {
          const [branches, departments] = await Promise.all([
            branchDropdownOptions(),
            fetchDepartmentsDropdown(),
          ]);
          setBranchOptions(branches || organizationBranches || []);
          setDepartmentOptions(departments || departmentOption || []);
        } catch (error) {
          console.error("Failed to load branch/department dropdowns:", error);
        }
      };
      loadDropdowns();
    }
  }, [isEditing]);


  const [designationOptions, setDesignationOptions] = useState<any[]>([]);


  if (typeof window === "undefined") return null;


  // Use theme context
  const {
    theme: themeMode,
    primaryColor: customPrimaryColor,
    setTheme,
    setPrimaryColor,
    applyTheme,
  } = useTheme();
  const [selectedPreset, setSelectedPreset] = useState("Ocean Blue");
  // Server-resolved user id from the HttpOnly session (/auth/me).
  const sessionUserId = useAuthStore((state) => state.user?.main_user_id ?? null);
  const decryptedUserId = sessionUserId != null ? String(sessionUserId) : "";
  const [isLoading, setIsLoading] = useState(false);

  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);

  // Editing states

  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showDeactivateDialog, setShowDeactivateDialog] = useState(false);
  const [customColor, setCustomColor] = useState("#0068FF");
  const [colorPickerValues, setColorPickerValues] = useState({
    r: 0,
    g: 104,
    b: 255,
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordErrors, setPasswordErrors] = useState<{
    [key: string]: string;
  }>({});

  const [loading, setLoading] = useState<boolean>(true);
  const [userProfile, setUserProfile] = useState<any>(null);

  const updateUserData = (updatedUser: any) => {
    const stored = localStorage.getItem("login_user_profile");
    if (!stored) return;

    const userData = JSON.parse(stored);

    userData.first_name = updatedUser.first_name;
    userData.last_name = updatedUser.last_name;
    userData.profile_image = updatedUser.profile_image;

    localStorage.setItem("login_user_profile", JSON.stringify(userData));

    useLoginUserStore.getState().setLoginUser(userData);
  };
  const getUser = async () => {
    try {
      const userId = decryptedUserId; // 👈 id kahi tari session/cookie madhun ghe
      setLoading(true);
      const data = await fetchSingleUserDetails(userId);
      if (data) {
        setUserProfile(data);
        updateUserData(data);
      }
    } catch (err) {
      console.error("Failed to load user:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getUser();
  }, []);
  useEffect(() => {
    if (!userProfile?.theme_preferences) return;

    const { preset, primaryColor } = userProfile.theme_preferences;

    if (preset) {
      setSelectedPreset(preset);
    }

    if (primaryColor) {
      setCustomColor(primaryColor);
      setPrimaryColor(primaryColor);
    }
  }, [userProfile]);
  useEffect(() => {
    if (customPrimaryColor) {
      setCustomColor(customPrimaryColor);
      setColorPickerValues(hexToRgb(customPrimaryColor));
    }
  }, [customPrimaryColor]);

  const [editForm, setEditForm] = useState<any>(userProfile);
  // Sync editForm with userProfile when userProfile changes
  useEffect(() => {
    setEditForm(userProfile);
  }, [userProfile]);


  const prevDeptRef = useRef<any>(null);

  useEffect(() => {
    const department_id = editForm?.department_id;

    const loadDesignations = async () => {
      if (!department_id) {
        setDesignationOptions([]);
        return;
      }

      try {
        const desigs = await fetchDesignationsByDepartment(department_id);
        setDesignationOptions(desigs);

        // Clear only if the department actually changed from a previous value
        const deptChanged =
          prevDeptRef.current !== null &&
          String(prevDeptRef.current) !== String(department_id);

        if (deptChanged) {
          handleInputChange("designation_id", "");
        }
      } catch (error) {
        console.error("Failed to load designations:", error);
      } finally {
        prevDeptRef.current = department_id;
      }
    };

    loadDesignations();
  }, [editForm?.department_id]);

  const getInitials = (first_name: string, last_name: string) => {
    return `${first_name?.charAt(0)}${last_name?.charAt(0)}`.toUpperCase();
  };

  const { formatDate, formatTime, formatDateTime, formatCurrency, settings } =
    useFormatters();

  const handleThemeModeChange = async (mode: "light" | "dark" | "system") => {
    setTheme(mode);

    try {
      await updateThemePreferences({
        theme: mode,
        preset: selectedPreset,
        primaryColor: customPrimaryColor,
      });

      const theme = JSON.stringify({
        theme: mode,
        preset: selectedPreset,
        primaryColor: customPrimaryColor,
      });

      // Shared by every tab (lib/themePreference.ts) — not per-tab sessionStorage.
      saveThemePreference(JSON.parse(theme));
      toast.success(`Switched to ${mode} mode`);
    } catch (err) {
      console.error(err);
      toast.error("Failed to save theme");
    }
  };
  const handlePrimaryColorChange = (color: string) => {
    setPrimaryColor(color);

    // Find matching preset or set to custom
    const matchingPreset = themePresets.find(
      (preset) => preset.primaryColor.toLowerCase() === color.toLowerCase(),
    );
    const presetName = matchingPreset ? matchingPreset.name : "Custom";
    setSelectedPreset(presetName);
    localStorage.setItem("selectedPreset", presetName);
  };

  const handlePresetChange = async (preset: string) => {
    const selected = themePresets.find((p) => p.name === preset);

    if (!selected) return;

    setSelectedPreset(preset);
    setCustomColor(selected.primaryColor);
    setPrimaryColor(selected.primaryColor); // Apply theme immediately

    try {
      await updateThemePreferences({
        theme: themeMode,
        preset,
        primaryColor: selected.primaryColor,
      });

      const theme = JSON.stringify({
        theme: themeMode,
        preset,
        primaryColor: selected.primaryColor,
      });

      // Shared by every tab (lib/themePreference.ts) — not per-tab sessionStorage.
      saveThemePreference(JSON.parse(theme));
      toast.success(`${preset} theme applied`);
    } catch (err) {
      console.error(err);
      toast.error("Failed to save theme preference");
    }
  };
  // Color picker functions
  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
      : { r: 0, g: 104, b: 255 };
  };

  const rgbToHex = (r: number, g: number, b: number) => {
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  };

  const handleColorChange = async (newColor: string) => {
    setCustomColor(newColor);

    const rgb = hexToRgb(newColor);
    setColorPickerValues(rgb);

    setPrimaryColor(newColor);
    setSelectedPreset("Custom");

    try {
      await updateThemePreferences({
        theme: themeMode,
        preset: "Custom",
        primaryColor: newColor,
      });

      const theme = JSON.stringify({
        theme: themeMode,
        preset: "Custom",
        primaryColor: newColor,
      });

      // Shared by every tab (lib/themePreference.ts) — not per-tab sessionStorage.
      saveThemePreference(JSON.parse(theme));
      toast.success("Theme updated");
    } catch (err) {
      console.error(err);
      toast.error("Failed to save theme preference");
    }
  };

  const handleRgbChange = (channel: "r" | "g" | "b", value: number) => {
    const newValues = { ...colorPickerValues, [channel]: value };
    setColorPickerValues(newValues);
    const hex = rgbToHex(newValues.r, newValues.g, newValues.b);
    setCustomColor(hex);
    handlePrimaryColorChange(hex);
  };

  const resetToDefault = () => {
    const defaultMode = "system";
    const defaultColor = "#0068FF";
    const defaultPreset = "Ocean Blue";

    localStorage.setItem("themeMode", defaultMode);
    localStorage.setItem("primaryColor", defaultColor);
    localStorage.setItem("selectedPreset", defaultPreset);

    applyTheme(defaultMode, defaultColor);

    setTheme(defaultMode);
    setPrimaryColor(defaultColor);

    setSelectedPreset(defaultPreset);
    setCustomColor(defaultColor);
    setColorPickerValues(hexToRgb(defaultColor));

    toast.success("Theme Reset to System");

    setTimeout(() => {
      document.documentElement.classList.remove("light", "dark");
      const isDarkNow = window.matchMedia(
        "(prefers-color-scheme: dark)",
      ).matches;
      document.documentElement.classList.add(isDarkNow ? "dark" : "light");
    }, 50);
  };

  const [profileErrors, setProfileErrors] = useState<Record<string, string>>({});

  // Same rules as the Add / Edit User form.
  const validateProfile = () => {
    const errors: Record<string, string> = {};
    const firstName = String(editForm?.first_name ?? "").trim();
    const email = String(editForm?.users_business_email ?? "").trim();

    if (!firstName) {
      errors.first_name = "First Name is required.";
    } else if (nameError("First Name", firstName)) {
      errors.first_name = nameError("First Name", firstName) as string;
    } else if (firstName.length < 2) {
      errors.first_name = "First Name must be at least 2 characters.";
    }

    for (const [field, label] of [
      ["middle_name", "Middle Name"],
      ["last_name", "Last Name"],
    ]) {
      const value = String(editForm?.[field] ?? "").trim();
      if (!value) continue;
      if (nameError(label, value)) {
        errors[field] = nameError(label, value) as string;
      } else if (value.length < 2) {
        errors[field] = `${label} must be at least 2 characters.`;
      }
    }

    if (!email) {
      errors.users_business_email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.users_business_email = "Invalid email format.";
    }

    const phone = String(editForm?.phone_number ?? "").replace(/\D/g, "");
    // A country code on its own counts as no number.
    if (phone.length > 4 && !/^\d{7,15}$/.test(phone)) {
      errors.phone_number = "Please enter a valid phone number.";
    }

    if (
      hasEditAccess("Organization Setting", "Branch") &&
      !editForm?.branch_id
    ) {
      errors.branch_id = "Branch Name is required.";
    }

    setProfileErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleEditToggle = () => {
    setProfileErrors({});
    if (isEditing) {
      setEditForm(userProfile); // Reset form if cancelling
    }
    setIsEditing(!isEditing);
  };

  const handleSave = async () => {
    try {
      if (!userProfile?.user_id) {
        toast.error("User ID missing, cannot update.");
        return;
      }
      if (!validateProfile()) return;

      // ✅ Only send editable fields
      const payload: any = {
        userId: userProfile.user_id,
        first_name: editForm.first_name,
        last_name: editForm.last_name,
        middle_name: editForm.middle_name,
        users_business_email: editForm.users_business_email,
        phone_number: editForm.phone_number,
        branch_id: editForm.branch_id,
        bio: editForm.bio,
        department_id: editForm.department_id,
        designation_id: editForm.designation_id,
        emp_id: editForm.emp_id,
      };

      await updateUser(payload);

      getUser();
      setIsEditing(false);

      toast.success("User updated successfully!");
    } catch (error: any) {
      console.error("Error saving user:", error);
      toast.error(error.message || "Failed to save user changes.");
    }
  };

  const handleInputChange = (field: string, value: string | number | null) => {
    setEditForm((prev: any) => ({ ...prev, [field]: value }));
    setProfileErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const handlePasswordChange = (field: string, value: string) => {
    setPasswordForm((prev) => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (passwordErrors[field]) {
      setPasswordErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const validatePassword = () => {
    const errors: { [key: string]: string } = {};

    // Current password
    if (!passwordForm.currentPassword) {
      errors.currentPassword = "Current password is required";
    }

    // New password
    if (!passwordForm.newPassword) {
      errors.newPassword = "New password is required";
    } else if (passwordForm.newPassword.length < 8) {
      errors.newPassword = "Password must be at least 8 characters";
    } else if (
      !/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(passwordForm.newPassword)
    ) {
      errors.newPassword =
        "Password must contain uppercase, lowercase, and number";
    } else if (passwordForm.newPassword === passwordForm.currentPassword) {
      errors.newPassword =
        "New password must be different from current password";
    }

    // Confirm password
    if (!passwordForm.confirmPassword) {
      errors.confirmPassword = "Please confirm your password";
    } else if (passwordForm.confirmPassword !== passwordForm.newPassword) {
      errors.confirmPassword = "Passwords do not match";
    }

    setPasswordErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handlePasswordSubmit = async () => {
    if (validatePassword()) {
      // Simulate password change

      const response = await setNewPassword({
        userId: Number(userProfile.register_user_login_id),
        currentPassword: passwordForm.currentPassword, // ✅ from state
        newPassword: passwordForm.newPassword,
        confirmPassword: passwordForm.confirmPassword,
      });

      toast.success(response.message);

      // Show success toast

      // Reset form and close dialog
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setPasswordErrors({});
      setShowPasswordDialog(false);
    }
  };

  const handleCancelPasswordChange = () => {
    setPasswordForm({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
    setPasswordErrors({});
    setShowPasswordDialog(false);
  };




  const handleUserImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    // ── validation ──
    const result = validateFile(file, { rules: PROFILE_IMAGE_RULES });
    if (!result.valid) {
      toast.error(result.error);
      event.target.value = "";
      return;
    }

    try {
      const res = await uploadUserProfileImage(
        Number(userProfile.user_id),
        file,
      );
      getUser();
      toast.success("Profile image updated!");
    } catch (err) {
      console.error("Image upload failed", err);
      toast.error("Failed to upload image");
    }
  };

  const [openUserPreview, setOpenUserPreview] = useState(false);

  return isLoading ? (
    <Loader fullPage />
  ) : (
    <RoutePermissionGuard
      moduleName="User Profile Setting"
      submoduleName="User Profile Setting"
    >
      <div className="w-full px-2 py-2 bg-background text-foreground">
        {/* Page Header */}
        <div className="max-xl:flex-wrap max-xl:gap-2 flex items-center justify-between mb-8 bg-background text-foreground">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">
              User Profile
            </h1>
            <p className="text-sm text-main">
              Manage your personal information and settings
            </p>
          </div>
          {/* Only Personal Info has editable fields */}
          {activeTab === "personal" && (
            <div className="max-xl:flex-wrap flex items-center gap-3">
              {isEditing ? (
                <>
                  <CancelActionButton
                    variant="outline"
                    onClick={handleEditToggle}
                    className="gap-2 bg-background hover:bg-muted"
                  >
                    {null}
                    Cancel
                  </CancelActionButton>
                  <Button onClick={handleSave} className="gap-2">
                    <Save className="h-4 w-4" />
                    Save Changes
                  </Button>
                </>
              ) : (
                hasEditAccess("User Profile Setting", "Profile") && (
                  <Button onClick={handleEditToggle} className="gap-2">
                    <Edit className="h-4 w-4" />
                    Edit Profile
                  </Button>
                )
              )}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Sidebar - Profile Summary */}
          <div className="lg:col-span-1">
            <Card className="shadow-lg border-border">
              <CardContent className="p-6">
                <div className="space-y-6">
                  {/* Profile Header */}
                  <div className="max-sm:flex-wrap flex items-start gap-6">
                    <>
                      <div className="relative inline-block flex-shrink-0 group">
                        <Avatar className="h-24 w-24 bg-primary">
                          <AvatarImage
                            src={
                              userProfile?.profile_image
                                ? `${process.env.NEXT_PUBLIC_API_URL}${userProfile.profile_image}`
                                : userProfile?.avatar?.avatar
                            }
                            alt={`${userProfile?.first_name} ${userProfile?.last_name}`}
                          />
                          <AvatarFallback className="text-xl bg-primary text-primary-foreground font-semibold">
                            {getInitials(
                              userProfile?.first_name,
                              userProfile?.last_name,
                            )}
                          </AvatarFallback>
                        </Avatar>

                        {/* 👁 Center Preview Button */}
                        {(userProfile?.profile_image ||
                          userProfile?.avatar?.avatar) && (
                            <button
                              onClick={() => setOpenUserPreview(true)}
                              className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition rounded-full"
                            >
                              <Eye className="h-6 w-6 text-white" />
                            </button>
                          )}

                        {/* Upload Button */}

                        {hasEditAccess("User Profile Setting", "Profile") && (
                          <FileUploadTooltip showPdfLimit={false}>
                            <label className="absolute bottom-0 right-0 z-10 h-7 w-7 bg-background border border-border rounded-full flex items-center justify-center cursor-pointer shadow-sm hover:bg-muted transition">
                              <Pencil className="h-3.5 w-3.5 text-primary" />
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={handleUserImageUpload}
                              />
                            </label>
                          </FileUploadTooltip>
                        )}
                      </div>

                      {/* Dialog */}
                      <Dialog
                        open={openUserPreview}
                        onOpenChange={setOpenUserPreview}
                      >
                        <DialogContent className="!w-[50rem] !max-w-[95vw] !h-[85vh] p-0 flex flex-col overflow-hidden rounded-xl">
                          {/* Header */}
                          <div className="flex-shrink-0 flex items-center justify-between px-5 py-3 border-b">
                            <h2 className="text-base font-semibold">
                              Profile Image
                            </h2>
                          </div>

                          {/* Body - scrollable */}
                          <div className="flex-1 overflow-auto min-h-0 p-4">
                            <img
                              src={
                                userProfile?.profile_image
                                  ? `${process.env.NEXT_PUBLIC_API_URL}${userProfile.profile_image}`
                                  : userProfile?.avatar?.avatar
                              }
                              alt="Profile Preview"
                              className="w-full h-auto block rounded-md"
                            />
                          </div>

                          {/* Footer */}
                          <div className="flex-shrink-0 flex justify-end px-5 py-2 border-t">
                            <Button
                              variant="outline"
                              className="gap-2 bg-background hover:bg-muted"
                              onClick={() => setOpenUserPreview(false)}
                            >
                              Close
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </>
                    <div className="flex-1 min-w-0 pt-1">
                      <div className="text-right">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <h2 className="text-xl font-semibold text-foreground truncate max-w-full sm:max-w-xs md:max-w-sm lg:max-w-md">
                              {userProfile?.first_name}{" "}
                              {userProfile?.middle_name}{" "}
                              {userProfile?.last_name}
                            </h2>
                          </TooltipTrigger>

                          <TooltipContent
                            side="top"
                            className="max-w-[400px] break-words"
                          >
                            {userProfile?.first_name} {userProfile?.middle_name}{" "}
                            {userProfile?.last_name}
                          </TooltipContent>
                        </Tooltip>
                        <div className="flex justify-end mt-3">
                          <Badge className="bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800">
                            <Check className="h-3 w-3 mr-1" />
                            {userProfile?.is_active ? "Active" : "Disabled"}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Quick Details */}
                  <div className="space-y-3">
                    <div className="max-xl:flex-wrap flex justify-between items-center gap-4">
                      <span className="text-sm text-main whitespace-nowrap">
                        Employee ID
                      </span>
                      <span className="text-sm font-medium text-foreground text-right break-all min-w-0">
                        {userProfile?.emp_id || "-"}
                      </span>
                    </div>
                    <div className="max-xl:flex-wrap max-xl:gap-2 flex justify-between items-center">
                      <span className="text-sm text-main">
                        Role
                      </span>
                      <span className="text-sm font-medium text-foreground">
                        {userProfile?.user_role?.role_name || "-"}
                      </span>
                    </div>
                    <div className="max-xl:flex-wrap flex justify-between items-center gap-4">
                      <span className="text-sm text-main">
                        Department
                      </span>
                      <span className="text-sm font-medium text-foreground text-right break-words min-w-0">
                        {userProfile?.user_department?.department_name || "-"}
                      </span>
                    </div>
                    <div className="max-xl:flex-wrap flex justify-between items-center gap-4">
                      <span className="text-sm text-main">
                        Designation
                      </span>
                      <span className="text-sm font-medium text-foreground text-right break-words min-w-0">
                        {userProfile?.user_designation?.designation_name || "-"}
                      </span>
                    </div>
                    <div className="max-xl:flex-wrap max-xl:gap-2 flex justify-between items-center">
                      <span className="text-sm text-main">
                        Join Date
                      </span>
                      <span className="text-sm font-medium text-foreground">
                        {formatDate(userProfile?.created_at)}
                      </span>
                    </div>
                    <div className="max-xl:flex-wrap max-xl:gap-2 flex justify-between items-center">
                      <span className="text-sm text-main">
                        Last Login
                      </span>
                      <span className="text-sm font-medium text-foreground">
                        {formatDateTime(
                          userProfile?.userLogintable?.last_login_at,
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Permissions & Access Card - Separate Card */}
            <Card className="shadow-lg border-border mt-6">
              <CardContent className="p-6">
                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-primary/10 dark:bg-primary/20 rounded-full flex items-center justify-center border border-primary/20 dark:border-primary/30">
                      <Shield className="h-4 w-4 text-primary dark:text-primary" />
                    </div>
                    <h3 className="font-semibold text-foreground">
                      Permissions & Access
                    </h3>
                  </div>
                  <div className="space-y-4 max-h-150 overflow-y-auto pr-2">
                    {/* NA-2930: list only modules the user can actually VIEW —
                        the same session permission tree the sidebar uses. The
                        API returns every module with ANY allowed rule. */}
                    {(userProfile?.permissions ?? [])
                      .filter((permission: string) =>
                        hasModulePermission(permission, actionEnums.VIEW),
                      )
                      .map((permission: string, index: number) => (
                        <div key={index} className="flex items-center gap-3 py-2">
                          <div className="p-1.5 bg-green-100 rounded-full dark:bg-green-900/20 flex-shrink-0">
                            <Check className="h-4 w-4 text-green-600 dark:text-green-400" />
                          </div>
                          <span className="text-sm font-medium text-foreground">
                            {permission}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2">
            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              className="space-y-6"
            >
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger
                  value="personal"
                  className="flex items-center gap-2"
                >
                  <User className="h-4 w-4" />
                  Personal Info
                </TabsTrigger>

                <TabsTrigger
                  value="settings"
                  className="flex items-center gap-2"
                >
                  <Settings className="h-4 w-4" />
                  Settings
                </TabsTrigger>
              </TabsList>

              {/* Personal Information Tab */}
              <TabsContent value="personal" className="space-y-6">
                {/* Personal Information */}
                <Card className="shadow-lg border-border">
                  <CardHeader>
                    <CardTitle className="text-lg font-semibold text-foreground">
                      Personal Information
                    </CardTitle>
                    <CardDescription className="text-sm text-sub">
                      Your personal details and contact information
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {isEditing ? (
                      /* Edit Mode - Form Inputs */
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <Label
                            htmlFor="first_name"
                            className="flex items-center gap-2"
                          >
                            <User className="h-4 w-4 text-primary" />
                            First Name <RequiredMark />
                          </Label>
                          <Input
                            id="first_name"
                            placeholder="Enter first name"
                            value={editForm.first_name}
                            onChange={(e) =>
                              handleInputChange("first_name", e.target.value)
                            }
                            className="h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
                          />
                          {profileErrors.first_name && (
                            <p className="text-sm text-red-600 dark:text-red-400">
                              {profileErrors.first_name}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label
                            htmlFor="middle_name"
                            className="flex items-center gap-2"
                          >
                            <User className="h-4 w-4 text-primary" />
                            Middle Name
                          </Label>
                          <Input
                            id="middle_name"
                            placeholder="Enter middle name"
                            value={editForm.middle_name}
                            onChange={(e) =>
                              handleInputChange("middle_name", e.target.value)
                            }
                            className="h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
                          />
                          {profileErrors.middle_name && (
                            <p className="text-sm text-red-600 dark:text-red-400">
                              {profileErrors.middle_name}
                            </p>
                          )}
                        </div>

                        {/*  */}
                        <div className="space-y-2">
                          <Label
                            htmlFor="last_name"
                            className="flex items-center gap-2"
                          >
                            <User className="h-4 w-4 text-primary" />
                            Last Name
                          </Label>
                          <Input
                            id="last_name"
                            placeholder="Enter last name"
                            value={editForm.last_name}
                            onChange={(e) =>
                              handleInputChange("last_name", e.target.value)
                            }
                            className="h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
                          />
                          {profileErrors.last_name && (
                            <p className="text-sm text-red-600 dark:text-red-400">
                              {profileErrors.last_name}
                            </p>
                          )}
                        </div>
                        <div className="space-y-2">
                          <Label
                            htmlFor="email"
                            className="flex items-center gap-2"
                          >
                            <Mail className="h-4 w-4 text-primary" />
                            Email Address <RequiredMark />
                          </Label>
                          <Input
                            id="users_business_email"
                            placeholder="Enter email address"
                            type="email"
                            value={editForm.users_business_email}
                            onChange={(e) =>
                              handleInputChange(
                                "users_business_email",
                                e.target.value,
                              )
                            }
                            className="h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
                          />
                          {profileErrors.users_business_email && (
                            <p className="text-sm text-red-600 dark:text-red-400">
                              {profileErrors.users_business_email}
                            </p>
                          )}
                        </div>
                        <div className="space-y-2">
                          <Label
                            htmlFor="phone"
                            className="flex items-center gap-2"
                          >
                            <Phone className="h-4 w-4 text-primary" />
                            Phone Number
                          </Label>
                         <PhoneNumberInput
  value={editForm.phone_number}
  onChange={(value) =>
    handleInputChange("phone_number", value)
  }
  placeholder="Phone number"
  className="h-9 border-border focus:border-primary focus:ring-1 focus:ring-primary"
  defaultCountry="IN"
/>
                          {profileErrors.phone_number && (
                            <p className="text-sm text-red-600 dark:text-red-400">
                              {profileErrors.phone_number}
                            </p>
                          )}
                        </div>

                        {hasEditAccess("Organization Setting", "Branch") && (
                          <div className="space-y-2">
                            <Label
                              htmlFor="branch_id"
                              className="flex items-center gap-2"
                            >
                              <MapPin className="h-4 w-4 text-primary" />
                              Branch <RequiredMark />
                            </Label>

                            <ShadCNSelect
                              showClearOption
                              value={
                                editForm?.branch_id
                                  ? {
                                    value: String(editForm.branch_id),
                                    label:
                                      branchOptions.find(
                                        (b) => b.value === editForm.branch_id,
                                      )?.label || "",
                                  }
                                  : null
                              }
                              onChange={(option: any) =>
                                handleInputChange(
                                  "branch_id",
                                  option ? Number(option.value) : null,
                                )
                              }
                              options={branchOptions.map((branch) => ({
                                value: String(branch.value),
                                label: branch.label,
                              }))}
                              placeholder="Select branch"
                              creatable={false}
                              multi={false}
                              className="h-9 border border-border rounded-md"
                            />
                            {profileErrors.branch_id && (
                              <p className="text-sm text-red-600 dark:text-red-400">
                                {profileErrors.branch_id}
                              </p>
                            )}
                          </div>
                        )}

                      </div>
                    ) : (
                      /* View Mode - Information Cards */
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* First Name */}
                        <div className="flex items-center gap-3 px-3 py-2 rounded-md border border-border bg-muted/30">
                          <div className="flex-shrink-0">
                            <div className="p-1.5 bg-primary/10 rounded-md">
                              <User className="h-4 w-4 text-primary" />
                            </div>
                          </div>

                          <p className="text-sm font-medium text-foreground whitespace-nowrap">
                            First Name:
                          </p>

                          <p className="text-sm text-foreground truncate">
                            {userProfile?.first_name || "-"}
                          </p>
                        </div>

                        {/* First Name */}
                        <div className="flex items-center gap-3 px-3 py-2 rounded-md border border-border bg-muted/30">
                          <div className="flex-shrink-0">
                            <div className="p-1.5 bg-primary/10 rounded-md">
                              <User className="h-4 w-4 text-primary" />
                            </div>
                          </div>

                          <p className="text-sm font-medium text-foreground whitespace-nowrap">
                            Middle Name:
                          </p>

                          <p className="text-sm text-foreground truncate">
                            {userProfile?.middle_name || "-"}
                          </p>
                        </div>

                        {/* Last Name */}
                        <div className="flex items-center gap-3 px-3 py-2 rounded-md border border-border bg-muted/30">
                          <div className="flex-shrink-0">
                            <div className="p-1.5 bg-primary/10 rounded-md">
                              <User className="h-4 w-4 text-primary" />
                            </div>
                          </div>

                          <p className="text-sm font-medium text-foreground whitespace-nowrap">
                            Last Name:
                          </p>

                          <p className="text-sm text-foreground truncate">
                            {userProfile?.last_name || "-"}
                          </p>
                        </div>

                        <div className="flex items-center gap-3 px-3 py-2 rounded-md border border-border bg-muted/30">
                          <div className="flex-shrink-0">
                            <div className="p-1.5 bg-primary/10 rounded-md">
                              <Mail className="h-4 w-4 text-primary" />
                            </div>
                          </div>

                          <p className="text-sm font-medium text-foreground whitespace-nowrap">
                            Email:
                          </p>

                          <p className="text-sm text-foreground truncate">
                            {userProfile?.users_business_email || "-"}
                          </p>
                        </div>

                        {/* Email Address */}

                        {/* Phone Number */}
                        {/* Phone Number */}
                        <div className="flex items-center gap-3 px-3 py-2 rounded-md border border-border bg-muted/30">
                          <div className="flex-shrink-0">
                            <div className="p-1.5 bg-primary/10 rounded-md">
                              <Phone className="h-4 w-4 text-primary" />
                            </div>
                          </div>

                          <p className="text-sm font-medium text-foreground whitespace-nowrap">
                            Phone:
                          </p>

                          <p className="text-sm text-foreground truncate">
                            {userProfile?.phone_number || "-"}
                          </p>
                        </div>

                        {/* Branch */}
                        <div className="flex items-center gap-3 px-3 py-2 rounded-md border border-border bg-muted/30">
                          <div className="flex-shrink-0">
                            <div className="p-1.5 bg-primary/10 rounded-md">
                              <MapPin className="h-4 w-4 text-primary" />
                            </div>
                          </div>

                          <p className="text-sm font-medium text-foreground whitespace-nowrap">
                            Branch:
                          </p>

                          <p className="text-sm text-foreground truncate">
                            {userProfile?.user_branch?.branch_name || "-"}
                          </p>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Work Information */}

                <Card className="shadow-lg border-border">
                  <CardHeader>
                    <CardTitle className="text-lg font-semibold text-foreground">
                      Work Information
                    </CardTitle>
                    <CardDescription className="text-sm text-sub">
                      Your role, department, and organizational details
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {hasEditAccess("Organization Setting", "User") &&
                      isEditing ? (
                      /* Edit Mode - Form Inputs */
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <Label
                            htmlFor="department_id"
                            className="flex items-center gap-2"
                          >
                            <Building className="h-4 w-4 text-primary" />
                            Department
                          </Label>

                          <ShadCNSelect
                            showClearOption
                            value={
                              editForm.department_id
                                ? {
                                  value: String(editForm.department_id),
                                  label:
                                    departmentOptions.find(
                                      (d: any) =>
                                        String(d.value) ===
                                        String(editForm.department_id),
                                    )?.label || "",
                                }
                                : null
                            }
                            onChange={(option: any) =>
                              handleInputChange(
                                "department_id",
                                option ? Number(option.value) : null, // convert back to number if needed
                              )
                            }
                            options={departmentOptions.map((dept) => ({
                              value: String(dept.value),
                              label: dept.label,
                            }))}
                            placeholder="Select department"
                            creatable={false}
                            multi={false}
                            className="h-9 border border-border rounded-md"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label
                            htmlFor="designation_id"
                            className="flex items-center gap-2"
                          >
                            <Briefcase className="h-4 w-4 text-primary" />
                            Designation
                          </Label>

                          <ShadCNSelect
                            showClearOption
                            value={
                              editForm.designation_id
                                ? {
                                  value: String(editForm.designation_id),
                                  label:
                                    designationOptions.find(
                                      (d: any) =>
                                        String(d.value) ===
                                        String(editForm.designation_id),
                                    )?.label || "",
                                }
                                : null
                            }
                            onChange={(option: any) =>
                              handleInputChange(
                                "designation_id",
                                option ? Number(option.value) : null,
                              )
                            }
                            options={designationOptions.map((desig: any) => ({
                              value: String(desig.value),
                              label: desig.label,
                            }))}
                            placeholder={
                              designationOptions.length
                                ? "Select designation"
                                : "Select department first"
                            }
                            creatable={false}
                            multi={false}
                            className="h-9 border border-border rounded-md"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label
                            htmlFor="emp_id"
                            className="flex items-center gap-2"
                          >
                            <User className="h-4 w-4 text-primary" />
                            Employee ID
                          </Label>
                          <Input
                            id="emp_id"
                            maxLength={MAX_TEXT_FIELD_LENGTH}
                            placeholder="Enter employee ID"
                            value={editForm?.emp_id}
                            onChange={(e) =>
                              handleInputChange("emp_id", e.target.value)
                            }
                            className="h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
                          />
                        </div>
                      </div>
                    ) : (
                      /* View Mode - Information Cards */
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Department */}
                        {/* Department */}
                        <div className="flex items-center gap-3 px-3 py-2 rounded-md border border-border bg-muted/30">
                          <div className="flex-shrink-0">
                            <div className="p-1.5 bg-primary/10 rounded-md">
                              <Building className="h-4 w-4 text-primary" />
                            </div>
                          </div>

                          <p className="text-sm font-medium text-foreground whitespace-nowrap">
                            Department:
                          </p>

                          <p className="text-sm text-foreground truncate">
                            {userProfile?.user_department?.department_name ||
                              "-"}
                          </p>
                        </div>

                        {/* Designation */}
                        <div className="flex items-center gap-3 px-3 py-2 rounded-md border border-border bg-muted/30">
                          <div className="flex-shrink-0">
                            <div className="p-1.5 bg-primary/10 rounded-md">
                              <Briefcase className="h-4 w-4 text-primary" />
                            </div>
                          </div>

                          <p className="text-sm font-medium text-foreground whitespace-nowrap">
                            Designation:
                          </p>

                          <p className="text-sm text-foreground truncate">
                            {userProfile?.user_designation?.designation_name ||
                              "-"}
                          </p>
                        </div>

                        {/* Employee ID */}
                        <div className="flex items-center gap-3 px-3 py-2 rounded-md border border-border bg-muted/30">
                          <div className="flex-shrink-0">
                            <div className="p-1.5 bg-primary/10 rounded-md">
                              <User className="h-4 w-4 text-primary" />
                            </div>
                          </div>

                          <p className="text-sm font-medium text-foreground whitespace-nowrap">
                            Employee ID:
                          </p>

                          <p className="text-sm text-foreground truncate break-all">
                            {userProfile?.emp_id || "-"}
                          </p>
                        </div>

                        {/* Access to branches */}
                        <div className="md:col-span-2 flex items-start gap-3 px-3 py-2 rounded-md border border-border bg-muted/30">
                          <div className="flex-shrink-0">
                            <div className="p-1.5 bg-primary/10 rounded-md">
                              <Building2 className="h-4 w-4 text-primary" />
                            </div>
                          </div>

                          <p className="text-sm font-medium text-foreground whitespace-nowrap">
                            Access to branches:
                          </p>

                          <div className="flex flex-wrap gap-2">
                            {userProfile?.branch_access?.length ? (
                              userProfile.branch_access.map((branch: any) => (
                                <span
                                  key={branch.branch_id}
                                  className="px-2 py-1 text-xs rounded-md bg-primary/10 text-primary font-medium"
                                >
                                  {branch.branch_name}
                                </span>
                              ))
                            ) : (
                              <p className="text-sm text-main">
                                N/A
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Settings Tab */}
              <TabsContent value="settings" className="space-y-6">
                <Card className="shadow-lg border-border">
                  <CardContent className="p-8">
                    {/* Account Settings Header */}
                    <div className="mb-8">
                      <h2 className="text-lg font-semibold text-foreground">
                        Account Settings
                      </h2>
                      <p className="text-sm text-sub mt-1">
                        Manage your account preferences and security settings
                      </p>
                    </div>

                    {/* Theme Customization Section */}

                    {hasEditAccess("User Profile Setting", "Theme") && (
                      <div className="mb-8">
                        <div className="flex items-center gap-3 mb-6">
                          <div className="p-2 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
                            <Palette className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-foreground">
                              Theme Customization
                            </h3>
                            <p className="text-sm text-main">
                              Personalize your interface appearance
                            </p>
                          </div>
                        </div>

                        {/* Theme Mode */}
                        <div className="mb-6">
                          <Label className="text-sm font-semibold text-foreground mb-3 block">
                            Theme Mode
                          </Label>
                          <div className="max-sm:grid-cols-1 grid grid-cols-3 gap-3">
                            <Button
                              variant={
                                themeMode === "light" ? "default" : "outline"
                              }
                              className={`h-16 flex-col gap-2 ${themeMode === "light" ? "border-primary bg-primary text-white" : "border-border hover:bg-muted"}`}
                              onClick={() => handleThemeModeChange("light")}
                            >
                              <Sun className="h-5 w-5" />
                              <span>Light</span>
                            </Button>
                            <Button
                              variant={
                                themeMode === "dark" ? "default" : "outline"
                              }
                              className={`h-16 flex-col gap-2 ${themeMode === "dark" ? "border-primary bg-primary text-white" : "border-border hover:bg-muted"}`}
                              onClick={() => handleThemeModeChange("dark")}
                            >
                              <Moon className="h-5 w-5" />
                              <span>Dark</span>
                            </Button>
                            <Button
                              variant={
                                themeMode === "system" ? "default" : "outline"
                              }
                              className={`h-16 flex-col gap-2 ${themeMode === "system" ? "border-primary bg-primary text-white" : "border-border hover:bg-muted"}`}
                              onClick={() => handleThemeModeChange("system")}
                            >
                              <Monitor className="h-5 w-5" />
                              <span>System</span>
                            </Button>
                          </div>
                        </div>

                        {/* Color Themes */}
                        <div className="mb-6">
                          <Label className="text-sm font-semibold text-foreground mb-3 block">
                            Color Themes
                          </Label>
                          <div className="max-lg:grid-cols-2 max-sm:grid-cols-1 grid grid-cols-4 gap-3">
                            {themePresets.map((preset) => (
                              <button
                                key={preset.name}
                                onClick={() => handlePresetChange(preset.name)}
                                className={`flex items-center gap-2 p-3 rounded-lg border-2 transition-all duration-200 ${selectedPreset === preset.name
                                  ? "border-primary bg-primary text-white shadow-md"
                                  : "border-border bg-muted/30 text-foreground hover:border-primary/50 hover:bg-muted/50"
                                  }`}
                              >
                                <div
                                  className="w-3 h-3 rounded-full flex-shrink-0"
                                  style={{
                                    backgroundColor: preset.primaryColor,
                                  }}
                                />
                                <span className="text-sm font-medium truncate">
                                  {preset.name}
                                </span>
                              </button>
                            ))}
                          </div>
                          <p className="text-xs text-main mt-1">
                            Choose your preferred color theme
                          </p>
                        </div>

                        {/* Custom Primary Color */}
                        <div className="mb-6">
                          <Label className="text-sm font-semibold text-foreground mb-3 block">
                            Custom Primary Color
                          </Label>
                          <div className="max-xl:flex-wrap flex items-center gap-3">
                            <Dialog
                              open={showColorPicker}
                              onOpenChange={setShowColorPicker}
                            >
                              <DialogTrigger asChild>
                                <div
                                  className="w-10 h-10 rounded border border-border flex-shrink-0 cursor-pointer hover:border-primary transition-colors"
                                  style={{ backgroundColor: customColor }}
                                />
                              </DialogTrigger>
                              <DialogContent
                                onInteractOutside={(event) =>
                                  event.preventDefault()
                                }
                                className="sm:max-w-md"
                              >
                                <DialogHeader>
                                  <DialogTitle>
                                    Custom Primary Color
                                  </DialogTitle>
                                  <DialogDescription>
                                    Choose a custom color for your theme
                                  </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4">
                                  {/* Color Preview */}
                                  <div className="flex items-center gap-3">
                                    <div
                                      className="w-12 h-8 rounded border border-border"
                                      style={{ backgroundColor: customColor }}
                                    />
                                    <Input
                                      value={customColor}
                                      onChange={(e) =>
                                        handleColorChange(e.target.value)
                                      }
                                      className="flex-1 h-10 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
                                      placeholder="#0068FF"
                                    />
                                  </div>

                                  {/* Color Gradient Picker Area */}
                                  <div className="relative">
                                    <div
                                      className="w-full h-48 rounded-lg border border-border cursor-crosshair"
                                      style={{
                                        background: `linear-gradient(to right, 
                                          hsl(0, 100%, 50%), 
                                          hsl(60, 100%, 50%), 
                                          hsl(120, 100%, 50%), 
                                          hsl(180, 100%, 50%), 
                                          hsl(240, 100%, 50%), 
                                          hsl(300, 100%, 50%), 
                                          hsl(360, 100%, 50%)),
                                        linear-gradient(to bottom, 
                                          transparent, 
                                          rgba(0,0,0,0.5))`,
                                      }}
                                      onClick={(e) => {
                                        const rect =
                                          e.currentTarget.getBoundingClientRect();
                                        const x = e.clientX - rect.left;
                                        const y = e.clientY - rect.top;
                                        const hue = (x / rect.width) * 360;
                                        const saturation = 100;
                                        const lightness =
                                          50 - (y / rect.height) * 25;

                                        // Convert HSL to RGB
                                        const h = hue / 360;
                                        const s = saturation / 100;
                                        const l = lightness / 100;

                                        const c = (1 - Math.abs(2 * l - 1)) * s;
                                        const x1 =
                                          c * (1 - Math.abs(((h * 6) % 2) - 1));
                                        const m = l - c / 2;
                                        let r = 0,
                                          g = 0,
                                          b = 0;

                                        if (0 <= h && h < 1 / 6) {
                                          r = c;
                                          g = x1;
                                          b = 0;
                                        } else if (1 / 6 <= h && h < 2 / 6) {
                                          r = x1;
                                          g = c;
                                          b = 0;
                                        } else if (2 / 6 <= h && h < 3 / 6) {
                                          r = 0;
                                          g = c;
                                          b = x1;
                                        } else if (3 / 6 <= h && h < 4 / 6) {
                                          r = 0;
                                          g = x1;
                                          b = c;
                                        } else if (4 / 6 <= h && h < 5 / 6) {
                                          r = x1;
                                          g = 0;
                                          b = c;
                                        } else if (5 / 6 <= h && h < 1) {
                                          r = c;
                                          g = 0;
                                          b = x1;
                                        }

                                        r = Math.round((r + m) * 255);
                                        g = Math.round((g + m) * 255);
                                        b = Math.round((b + m) * 255);

                                        const hex = rgbToHex(r, g, b);
                                        handleColorChange(hex);
                                      }}
                                    />

                                    {/* Color Rainbow Spectrum */}
                                    <div className="flex items-center gap-1 mt-3">
                                      <Paintbrush className="h-4 w-4 text-main" />
                                      <div className="flex-1 h-6 rounded-full border border-border overflow-hidden">
                                        <div
                                          className="w-full h-full"
                                          style={{
                                            background:
                                              "linear-gradient(to right, #ff0000, #ff8000, #ffff00, #80ff00, #00ff00, #00ff80, #00ffff, #0080ff, #0000ff, #8000ff, #ff00ff, #ff0080, #ff0000)",
                                          }}
                                        />
                                      </div>
                                    </div>
                                  </div>

                                  {/* RGB Controls */}
                                  <div className="max-sm:grid-cols-1 grid grid-cols-3 gap-3">
                                    <div className="text-center">
                                      <Label className="text-xs text-main">
                                        R
                                      </Label>
                                      <Input
                                        type="number"
                                        min="0"
                                        max="255"
                                        value={colorPickerValues.r}
                                        onChange={(e) =>
                                          handleRgbChange(
                                            "r",
                                            parseInt(e.target.value) || 0,
                                          )
                                        }
                                        className="text-center mt-1 h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
                                      />
                                    </div>
                                    <div className="text-center">
                                      <Label className="text-xs text-main">
                                        G
                                      </Label>
                                      <Input
                                        type="number"
                                        min="0"
                                        max="255"
                                        value={colorPickerValues.g}
                                        onChange={(e) =>
                                          handleRgbChange(
                                            "g",
                                            parseInt(e.target.value) || 0,
                                          )
                                        }
                                        className="text-center mt-1 h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
                                      />
                                    </div>
                                    <div className="text-center">
                                      <Label className="text-xs text-main">
                                        B
                                      </Label>
                                      <Input
                                        type="number"
                                        min="0"
                                        max="255"
                                        value={colorPickerValues.b}
                                        onChange={(e) =>
                                          handleRgbChange(
                                            "b",
                                            parseInt(e.target.value) || 0,
                                          )
                                        }
                                        className="text-center mt-1 h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
                                      />
                                    </div>
                                  </div>
                                </div>
                                <div className="max-xl:flex-wrap flex justify-end gap-2 mt-6">
                                  <CancelActionButton
                                    variant="outline"
                                    className="gap-2 bg-background hover:bg-muted"
                                    onClick={() => setShowColorPicker(false)}
                                  >
                                    {null}
                                    Cancel
                                  </CancelActionButton>
                                  <Button
                                    onClick={() => setShowColorPicker(false)}
                                  >
                                    Apply Color
                                  </Button>
                                </div>
                              </DialogContent>
                            </Dialog>
                            <Input
                              value={customColor}
                              onChange={(e) =>
                                handleColorChange(e.target.value)
                              }
                              className="flex-1 h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
                              placeholder="#0068FF"
                            />
                            <Button
                              variant="outline"
                              className="h-9 gap-2"
                              onClick={resetToDefault}
                            >
                              <Ban className="h-4 w-4" />
                              Reset
                            </Button>
                          </div>
                          <p className="text-xs text-main mt-1">
                            Enter a hex color code or use the color picker to
                            customize your theme
                          </p>
                        </div>

                        {/* Theme Preview */}
                      </div>
                    )}

                    <Separator className="my-8" />

                    {/* Security Settings */}
                    <div className="space-y-4">
                      {/* Password */}
                      <Dialog
                        open={showPasswordDialog}
                        onOpenChange={setShowPasswordDialog}
                      >
                        <div className="max-xl:flex-wrap max-xl:gap-2 flex items-center justify-between p-4 rounded-lg border border-border hover:bg-muted/30 transition-colors">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg">
                              <Key className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                            </div>
                            <div>
                              <div className="font-medium text-foreground">
                                Password
                              </div>
                            </div>
                          </div>
                          {hasEditAccess(
                            "User Profile Setting",
                            "Self Password Reset",
                          ) && (
                              <DialogTrigger asChild>
                                <Button variant="outline" size="sm">
                                  Change Password
                                </Button>
                              </DialogTrigger>
                            )}
                        </div>
                        <DialogContent
                          onInteractOutside={(event) => event.preventDefault()}
                          className="sm:max-w-md"
                        >
                          <DialogHeader>
                            <DialogTitle>Change Password</DialogTitle>
                            <DialogDescription>
                              Enter your current password and choose a new one.
                            </DialogDescription>
                          </DialogHeader>

                          <div className="space-y-4">
                            {/* Current Password */}
                            <div className="space-y-2">
                              <Label
                                htmlFor="current-password"
                                className="text-sm font-semibold"
                              >
                                Current Password <RequiredMark />
                              </Label>
                              <div className="relative">
                                <Input
                                  id="current-password"
                                  type={
                                    showCurrentPassword ? "text" : "password"
                                  } // 🔥 FIX
                                  placeholder="Enter your current password"
                                  value={passwordForm.currentPassword}
                                  onChange={(e) =>
                                    handlePasswordChange(
                                      "currentPassword",
                                      e.target.value,
                                    )
                                  }
                                  className={`h-10 pr-10 border-border  focus:border-primary focus:ring-primary ${passwordErrors.currentPassword
                                    ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                                    : ""
                                    }`}
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    setShowCurrentPassword(!showCurrentPassword)
                                  }
                                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400"
                                >
                                  {showCurrentPassword ? (
                                    <EyeOff size={16} />
                                  ) : (
                                    <Eye size={16} />
                                  )}
                                </button>
                              </div>
                              {passwordErrors.currentPassword && (
                                <p className="text-sm text-red-600 dark:text-red-400">
                                  {passwordErrors.currentPassword}
                                </p>
                              )}
                            </div>

                            {/* New Password */}
                            <div className="space-y-2">
                              <Label
                                htmlFor="new-password"
                                className="text-sm font-semibold"
                              >
                                New Password <RequiredMark />
                              </Label>
                              <div className="relative">
                                <Input
                                  id="new-password"
                                  type={showNewPassword ? "text" : "password"} // 👁 toggle
                                  placeholder="Enter new password"
                                  value={passwordForm.newPassword}
                                  onChange={(e) =>
                                    handlePasswordChange(
                                      "newPassword",
                                      e.target.value,
                                    )
                                  }
                                  className={`h-10 pr-10 border-border  focus:border-primary focus:ring-primary ${passwordErrors.newPassword
                                    ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                                    : ""
                                    }`}
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    setShowNewPassword(!showNewPassword)
                                  }
                                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400"
                                >
                                  {showNewPassword ? (
                                    <EyeOff size={16} />
                                  ) : (
                                    <Eye size={16} />
                                  )}
                                </button>
                              </div>

                              {passwordErrors.newPassword && (
                                <p className="text-sm text-red-600 dark:text-red-400">
                                  {passwordErrors.newPassword}
                                </p>
                              )}

                              {/* Password rules UI */}
                              <div className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
                                <p>Password must:</p>
                                <ul className="list-disc list-inside pl-2 space-y-1">
                                  <li
                                    className={
                                      passwordForm.newPassword.length >= 8
                                        ? "text-green-600 dark:text-green-400"
                                        : ""
                                    }
                                  >
                                    Be at least 8 characters long
                                  </li>
                                  <li
                                    className={
                                      /(?=.*[a-z])/.test(
                                        passwordForm.newPassword,
                                      )
                                        ? "text-green-600 dark:text-green-400"
                                        : ""
                                    }
                                  >
                                    Contain a lowercase letter
                                  </li>
                                  <li
                                    className={
                                      /(?=.*[A-Z])/.test(
                                        passwordForm.newPassword,
                                      )
                                        ? "text-green-600 dark:text-green-400"
                                        : ""
                                    }
                                  >
                                    Contain an uppercase letter
                                  </li>
                                  <li
                                    className={
                                      /(?=.*\d)/.test(passwordForm.newPassword)
                                        ? "text-green-600 dark:text-green-400"
                                        : ""
                                    }
                                  >
                                    Contain a number
                                  </li>
                                </ul>
                              </div>
                            </div>

                            {/* Confirm Password */}
                            <div className="space-y-2">
                              <Label
                                htmlFor="confirm-password"
                                className="text-sm font-semibold"
                              >
                                Confirm New Password <RequiredMark />
                              </Label>
                              <div className="relative">
                                <Input
                                  id="confirm-password"
                                  type={
                                    showConfirmPassword ? "text" : "password"
                                  } // 🔥 key change
                                  placeholder="Re-enter new password"
                                  value={passwordForm.confirmPassword}
                                  onChange={(e) =>
                                    handlePasswordChange(
                                      "confirmPassword",
                                      e.target.value,
                                    )
                                  }
                                  className={`h-10 pr-10 border-border  focus:border-primary focus:ring-primary ${passwordErrors.confirmPassword
                                    ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                                    : ""
                                    }`}
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    setShowConfirmPassword(!showConfirmPassword)
                                  }
                                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400"
                                >
                                  {showConfirmPassword ? (
                                    <EyeOff size={16} />
                                  ) : (
                                    <Eye size={16} />
                                  )}
                                </button>
                              </div>

                              {passwordErrors.confirmPassword && (
                                <p className="text-sm text-red-600 dark:text-red-400">
                                  {passwordErrors.confirmPassword}
                                </p>
                              )}

                              {passwordForm.confirmPassword &&
                                passwordForm.newPassword ===
                                passwordForm.confirmPassword && (
                                  <div className="flex items-center gap-1 text-green-600 dark:text-green-400">
                                    <CheckCircle className="h-4 w-4" />
                                    <span className="text-sm">
                                      Passwords match
                                    </span>
                                  </div>
                                )}
                            </div>
                          </div>

                          {/* Footer */}
                          <div className="max-xl:flex-wrap flex justify-end gap-2 mt-6">
                           <CancelActionButton
  type="button"
  variant="outline"
  onClick={handleCancelPasswordChange}
  className="gap-2 bg-background hover:bg-muted"
>
  {null}
  Cancel
</CancelActionButton>
                            <Button onClick={handlePasswordSubmit}>
                              Change Passwordd
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>


                    </div>
                  </CardContent>
                </Card>

              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </RoutePermissionGuard>
  );
}

export default UserProfilePage;
