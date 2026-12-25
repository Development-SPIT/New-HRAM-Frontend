"use client";
import { ActiveStatusBadge } from "@/app/(common)/(components)/(models)/badges";
import { CancelActionButton, CreateActionButton } from "@/app/(common)/(components)/(models)/buttons";
import { Avatar, AvatarFallback, AvatarImage } from "@/app/(common)/(components)/(models)/avatar";
import { Button } from "@/app/(common)/(components)/(models)/button";
import { Checkbox } from "@/app/(common)/(components)/(models)/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/app/(common)/(components)/(models)/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@/app/(common)/(components)/(models)/dropdown-menu";
import { Input } from "@/app/(common)/(components)/(models)/input";
import { Label } from "@/app/(common)/(components)/(models)/label";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/app/(common)/(components)/(models)/tooltip";
import { FileUploadTooltip } from "@/app/(common)/(components)/(models)/tooltips";
import { PhoneNumberInput } from "@/app/(common)/(components)/(models)/PhoneNumberInput"; // Assuming this is your custom component
import { PROFILE_IMAGE_RULES, validateFile } from "@/shared/utils/imageValidator";
import {
  Building,
  Eye,
  FileText,
  Mail,
  Phone,
  RefreshCcw,
  RefreshCcwDot,
  Trash2,
  Upload,
  User,
  UserPlus
, Plus} from "lucide-react";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useCount } from "@/app/(modules)/contexts/CountContext";
import { ShadCNSelect } from "@/app/(common)/(components)/(models)/dropdowns";
import { fetchDesignationsByDepartment } from "@/services/designationApi";
import { createUsers, getUserById, updateUsers } from "@/services/userApi"; // Replace with your actual API functions
import {
  MAX_PASSWORD_LENGTH,
  NAME_FIELDS,
  NAME_LABELS,
  passwordError,
} from "../utils";
import { MAX_TEXT_FIELD_LENGTH, nameError } from "@/shared/utils/nameValidation";
import { CLEARFORM, CLEARVALIDATION } from "../constants";
import { generatePassword } from "@/shared/utils/generatePassword";
import { Field } from "@/app/(common)/(components)/(models)/inputs";

const viewValueClassName =
  "font-semibold min-w-0 break-words [overflow-wrap:anywhere]";

// Format branch display for view mode

const UserAddEditView = ({
  open,
  onOpenChange,
  userId,
  view,
  organizationBranches,
  departmentOption,
  // designationOptions,
  roleOptions,
  refreshList,
}: {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  userId?: number | string | undefined | null;
  view?: boolean;
  organizationBranches: { value: string | number; label: string }[];
  departmentOption: { value: string | number; label: string }[];
  designationOptions: { value: string | number; label: string }[];
  roleOptions: { value: string | number; label: string }[];
  refreshList: () => void;
}) => {

  const { increment } = useCount();
  const [formData, setFormData] = useState<any>(CLEARFORM);
  const [singleUserData, setSingleUserData] = useState<any>(null);
  const [validation, setValidation] = useState(CLEARVALIDATION);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [filteredRoles, setFilteredRoles] = useState<any[]>([]);
  const [generatedPassword, setGeneratedPassword] = useState<any>("");
  const [submitMode, setSubmitMode] = useState<"create" | "invite" | null>(
    null,
  );

  const [designationOptions, setDesignationOptions] = useState<any[]>([]);
  const [designationLoading, setDesignationLoading] = useState(false);

  // Close Modal
  const handleClose = () => {
    setFormData(CLEARFORM);
    setValidation(CLEARVALIDATION);
    setSingleUserData(null);
    if (onOpenChange) onOpenChange(false);
  };

  const isEditLoading = useRef(true);

  const SUPER_ADMIN_ROLE_ID = 1;

  useEffect(() => {
    if (!open || !userId) {
      setSingleUserData(null);
      return;
    }

    const fetchUserDetails = async () => {
      try {
        const userData = await getUserById(userId);
        setSingleUserData(userData);

        // Filter roles safely
        const SUPER_ADMIN_ROLE_ID = 1;
        let roles = roleOptions ?? [];

        if (Number(userData.role_id) !== SUPER_ADMIN_ROLE_ID) {
          roles = roles.filter((r) => Number(r.value) !== SUPER_ADMIN_ROLE_ID);
        }

        setFilteredRoles(roles);

        // Prefill form data
        setFormData({
          first_name: userData?.first_name || "",
          middle_name: userData?.middle_name || "",
          last_name: userData?.last_name || "",
          profile_image: userData?.profile_image || "",
          users_business_email: userData?.users_business_email || "",
          phone_number: userData?.phone_number || "",
          branch: userData?.branch || [],
          role_id: userData?.role_id ? String(userData.role_id) : "",
          department_id: userData?.department_id
            ? String(userData.department_id)
            : "",
          designation_id: "",
          is_active: userData?.is_active ?? false,
          is_department_head: Boolean(userData.is_department_head),
          emp_id: userData?.emp_id || "",
          branch_id: userData?.branch_id || "",
          branch_access: userData?.branch_access || [],
          auto_generate_password: false,
          force_password_change_first_login: false,
          password: "",
          invite_user: false,
        });

        // Load designations
        if (userData?.department_id) {
          const desigs = await fetchDesignationsByDepartment(
            userData.department_id,
          );
          setDesignationOptions(desigs);
          setDesignationLoading(false);
        } else {
          setDesignationOptions([]);
        }

        isEditLoading.current = false;
      } catch (err) {
        toast.error("Failed to fetch user details");
      }
    };

    fetchUserDetails();
  }, [open, userId, roleOptions]);

  useEffect(() => {
    if (!open || userId) return; // create mode only
    if (roleOptions.length === 0) return;

    const SUPER_ADMIN_ROLE_ID = 1;

    // Create user: normally hide Super Admin
    const roles = roleOptions.filter(
      (r) => Number(r.value) !== SUPER_ADMIN_ROLE_ID,
    );

    setFilteredRoles(roles);
  }, [open, userId, roleOptions]);

  useEffect(() => {
    if (!open || userId) return;
    if (roleOptions.length === 0) return;
    if (!singleUserData?.role_id) return; // ✅ KEY FIX

    const SUPER_ADMIN_ROLE_ID = 1;

    let roles = [...roleOptions];

    if (Number(singleUserData.role_id) !== SUPER_ADMIN_ROLE_ID) {
      roles = roles.filter((r) => Number(r.value) !== SUPER_ADMIN_ROLE_ID);
    }

    setFilteredRoles(roles);

    const roleExists = roles.some(
      (r) => String(r.value) === String(singleUserData.role_id),
    );

    setFormData((prev: any) => ({
      ...prev,
      role_id: roleExists ? String(singleUserData.role_id) : "",
    }));
  }, [open, userId, singleUserData, roleOptions]);

  useEffect(() => {
    if (!singleUserData?.designation_id) return;
    if (designationOptions.length === 0) return;

    const match = designationOptions.find(
      (d: any) => String(d.value) === String(singleUserData.designation_id),
    );

    if (match) {
      setFormData((prev: any) => ({
        ...prev,
        designation_id: String(match.value),
      }));
    }
  }, [designationOptions, singleUserData]);

  useEffect(() => {
    if (!singleUserData) return;

    let roles = roleOptions ?? [];

    if (Number(singleUserData.role_id) !== SUPER_ADMIN_ROLE_ID) {
      roles = roles.filter((r) => Number(r.value) !== SUPER_ADMIN_ROLE_ID);
    }

    setFilteredRoles(roles);
  }, [singleUserData, roleOptions]);

  // Check if the current user being edited is Super Admin
  const isSuperAdmin = Number(formData.role_id) === SUPER_ADMIN_ROLE_ID;

  const handleInputChange = async (
    field: keyof typeof CLEARFORM,
    value: any,
  ) => {

    // ======================
    // update form state (ONLY ONCE)
    // ======================
    setFormData((prev: any) => ({
      ...prev,
      [field]: value,
    }));

    // ======================
    // clear validation instantly when user edits field
    // ======================
    setValidation((prev) => ({
      ...prev,
      // names: show the "letters only" error while typing, clear otherwise
      [field]: NAME_FIELDS.includes(field as string)
        ? nameError(NAME_LABELS[field as string], value)
        : undefined,
    }));

    // ======================
    // department special logic
    // ======================
    if (field === "department_id") {
      if (!value) {
        setDesignationOptions([]);
        setFormData((prev: any) => ({ ...prev, designation_id: "" }));
        return;
      }

      setDesignationLoading(true);

      const desigs: any = await fetchDesignationsByDepartment(value);

      setDesignationOptions(desigs);
      setDesignationLoading(false);

      // ❌ DO NOT clear during edit prefill
      if (!isEditLoading.current) {
        setFormData((prev: any) => ({
          ...prev,
          designation_id: "",
        }));
      }
    }
  };

  useEffect(() => {
  }, [designationOptions, formData.designation_id]);

  // Validate form
  const validateForm = () => {
    const errors = { ...CLEARVALIDATION };

    let isValid = true;

    if (!formData.first_name) {
      errors.first_name = "First Name is required.";
      isValid = false;
    } else if (nameError("First Name", formData.first_name)) {
      errors.first_name = nameError("First Name", formData.first_name) as string;
      isValid = false;
    } else if (formData.first_name.length < 2) {
      errors.first_name = "First Name must be at least 2 characters.";
      isValid = false;
    }

    if (formData.middle_name && nameError("Middle Name", formData.middle_name)) {
      errors.middle_name = nameError("Middle Name", formData.middle_name) as string;
      isValid = false;
    } else if (formData.middle_name && formData.middle_name.length < 2) {
      errors.middle_name = "Middle Name must be at least 2 characters.";
      isValid = false;
    }

    if (formData.last_name && nameError("Last Name", formData.last_name)) {
      errors.last_name = nameError("Last Name", formData.last_name) as string;
      isValid = false;
    } else if (formData.last_name && formData.last_name.length < 2) {
      errors.last_name = "Last Name must be at least 2 characters.";
      isValid = false;
    }

    if (!formData.users_business_email) {
      errors.users_business_email = "Email is required.";
      isValid = false;
    } else if (formData.users_business_email.length > MAX_TEXT_FIELD_LENGTH) {
      errors.users_business_email = `Email cannot exceed ${MAX_TEXT_FIELD_LENGTH} characters.`;
      isValid = false;
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.users_business_email)
    ) {
      errors.users_business_email = "Invalid email format.";
      isValid = false;
    }

    // ======================
    // Phone validation
    // ======================
    if (!formData.phone_number) {
      errors.phone_number = ""; // clear error when empty
    } else if (!/^\d{7,15}$/.test(formData.phone_number.replace(/\D/g, ""))) {
      errors.phone_number = "Please enter a valid phone number.";
      isValid = false;
    } else {
      errors.phone_number = "";
    }

    if (!formData.role_id) {
      errors.role_id = "Role Name is required.";
      isValid = false;
    }

    if (!formData.branch_id) {
      errors.branch_id = "Branch Name is required.";
      isValid = false;
    }

    if (formData.emp_id.length > MAX_TEXT_FIELD_LENGTH) {
      errors.emp_id = `Employee ID cannot exceed ${MAX_TEXT_FIELD_LENGTH} characters.`;
      isValid = false;
    }

    setValidation(errors);

    return { isValid };

  };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (view) return;

    // 🔥 Detect which button was clicked
    const submitter = (e.nativeEvent as SubmitEvent)
      .submitter as HTMLButtonElement | null;

    const mode =
      submitter?.value === "create" || submitter?.value === "invite"
        ? submitter.value
        : submitMode;

    setSubmitMode(mode as "create" | "invite");

    // ✅ Compute effective password
    const effectivePassword = formData.password?.trim() || generatedPassword || null;

    // ✅ BLOCK CREATE if password missing
    if (mode === "create" && !effectivePassword) {
      toast.warning("Please enter or generate a password before creating the user");
      return;
    }

    if (mode === "invite" && formData.auto_generate_password && !effectivePassword) {
      toast.warning("Please enter or generate a password before sending invitation");
      return;
    }

    const invalidPassword = effectivePassword
      ? passwordError(effectivePassword)
      : undefined;
    if (invalidPassword) {
      setValidation((prev) => ({ ...prev, password: invalidPassword }));
      return;
    }

    // ✅ Form validation

    const { isValid } = validateForm();
    if (!isValid) {
      const firstError = Object.values(validation).find(Boolean);
      toast.warning(firstError || "Validation failed");
      return;
    }

    setIsSubmitting(true);

    try {
      let result;

      if (userId) {
        // =========================
        // UPDATE USER
        // =========================
        result = await updateUsers(formData, userId);
      } else {
        // =========================
        // CREATE / INVITE USER
        // =========================
        const payload: any = { ...formData };

        if (mode === "create") {
          payload.invite_user = false;
          payload.password = effectivePassword;
        }

        if (mode === "invite") {
          if (!formData.users_business_email) {
            toast.warning("Email is required to invite user");
            setIsSubmitting(false);
            return;
          }

          payload.invite_user = true;

          // Auto-generate password or use typed password
          if (formData.auto_generate_password || effectivePassword) {
            payload.password = effectivePassword;
          } else {
            // invite-only, remove password
            delete payload.password;
          }
        }


        result = await createUsers(payload);

        if (result?.status === 200 || result?.status === 201) {
          increment("users");
        }
      }

      // =========================
      // SUCCESS HANDLING
      // =========================
      if (result?.status === 200 || result?.status === 201) {
        toast.success(
          result.message ||
          (userId ? "User updated successfully" : "User created successfully"),
        );

        refreshList();
        setFormData(CLEARFORM);
        setGeneratedPassword(""); // reset generated password
        handleClose();
      } else {
        toast.warning(result?.message || "Something went wrong");
      }
    } catch (error: any) {
      console.error("User form error:", error);
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        `Failed to ${userId ? "update" : "create"} user`;
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };


  const dialogTitle = view
    ? "View User"
    : userId
      ? "Edit User"
      : "Add New User";
  const dialogDescription = view
    ? "Complete information about the selected user."
    : userId
      ? "Update user details and information."
      : "Create a new user account with profile information.";

  // Auto-generate when checkbox is checked
  useEffect(() => {
    if (formData.auto_generate_password) {
      const password = generatePassword();
      setGeneratedPassword(password);
      setValidation((prev) => ({ ...prev, password: "" }));
    } else {
      setGeneratedPassword("");
      setValidation((prev) => ({ ...prev, password: "" }));
    }
  }, [formData.auto_generate_password]);



  const passwordInputRef = React.useRef<HTMLInputElement>(null);

  const copyPassword = async () => {
    const value = passwordInputRef.current?.value;
    if (!value) return;

    passwordInputRef.current?.select();

    if (window.isSecureContext && navigator.clipboard) {
      await navigator.clipboard.writeText(value);
    } else {
      document.execCommand("copy");
    }

    toast.success("Password copied to clipboard");
  };

  // --- File Upload Handler ---
  const handleFileUpload = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = event.target.files;
      if (!files || !files[0]) return;

      const file = files[0];

      // ── validation ──
      const result = validateFile(file, { rules: PROFILE_IMAGE_RULES });
      if (!result.valid) {
        toast.error(result.error);
        event.target.value = "";
        return;
      }

      // ✅ Convert to base64 so it can be sent as JSON
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result as string;
        setFormData((prev: any) => ({
          ...prev,
          documents: [
            {
              name: file.name,
              type: file.type,
              size: file.size,
              base64,
              previewUrl: base64,
            },
          ],
        }));
        toast.success("Document uploaded successfully");
      };
      reader.readAsDataURL(file);

      event.target.value = "";
    },
    []
  );
  const getInitials = (first_name: string, last_name: string) => {
    return `${first_name?.charAt(0)}${last_name?.charAt(0)}`.toUpperCase();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose || onOpenChange}>
      <DialogContent
        className={`${view ? "!w-[60rem]" : "!w-[80rem]"
          } !max-w-[90vw] max-h-[95vh]`}
        onInteractOutside={(event) => event.preventDefault()}
      >
        <DialogHeader className="pb-3">
          <DialogTitle className="flex items-center gap-2">
            {view ? (
              <Eye className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            ) : (
              <UserPlus className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            )}
            {dialogTitle}
          </DialogTitle>
          <DialogDescription>{dialogDescription}</DialogDescription>
        </DialogHeader>

        {view && userId ? (
          <div className="overflow-y-auto max-h-[calc(95vh-200px)] pr-2 p-1">
            <div className="space-y-4">
              <div className="flex justify-center">
                <Avatar className="h-24 w-24 bg-primary">
                  <AvatarImage
                    src={
                      formData.documents?.[0]?.previewUrl ||
                      (formData.profile_image
                        ? `${process.env.NEXT_PUBLIC_API_URL}${formData.profile_image}`
                        : undefined)
                    }
                    alt="Profile"
                  />
                  <AvatarFallback className="text-xl bg-primary text-primary-foreground font-semibold">
                    {getInitials(formData.first_name, formData.last_name)}
                  </AvatarFallback>
                </Avatar>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 [&>div]:min-w-0">
                <div>
                  <p className="text-sm font-medium text-main">
                    Full Name
                  </p>
                  <p className={viewValueClassName}>
                    {[
                      formData.first_name,
                      formData.middle_name,
                      formData.last_name,
                    ]
                      .filter(Boolean)
                      .join(" ") || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-main">
                    Email
                  </p>
                  <p className={viewValueClassName}>
                    {formData.users_business_email || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-main">
                    Phone Number
                  </p>
                  <p className={viewValueClassName}>
                    {formData.phone_number || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-main">
                    Employee ID
                  </p>
                  <p className={viewValueClassName}>{formData.emp_id || "-"}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-main">
                    Branch
                  </p>
                  <p className={viewValueClassName}>


                    {formData.branch_id
                      ? organizationBranches.find(
                        (b) => String(b.value) === String(formData.branch_id)
                      )?.label || "-"
                      : "-"}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-main">
                    Department
                  </p>
                  <p className={viewValueClassName}>
                    {formData.department_id
                      ? departmentOption.find(
                        (d) =>
                          String(d.value) === String(formData.department_id),
                      )?.label || "-"
                      : "-"}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-main">
                    Designation
                  </p>
                  <p className={viewValueClassName}>
                    {singleUserData?.user_designation?.designation_name}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-main">
                    Role
                  </p>
                  <p className={viewValueClassName}>
                    {formData.role_id
                      ? roleOptions.find(
                        (r) => String(r.value) === String(formData.role_id),
                      )?.label || "-"
                      : "-"}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-main">
                    Department Head
                  </p>
                  <p className="font-semibold">
                    {formData.is_department_head ? "Yes" : "No"}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-main">
                    Status
                  </p>
                  <ActiveStatusBadge isActive={formData.is_active} />
                </div>
              </div>
            </div>
            <DialogFooter className="mt-4 pt-3 border-t border-border">
              <Button type="button" variant="outline"
                className="gap-2 bg-background hover:bg-muted"

                onClick={handleClose}>
                Close
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="overflow-y-auto max-h-[calc(95vh-200px)] pr-2 p-1">
              <div className="space-y-4">
                {/* Personal & Contact Information */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Personal Information */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 pb-1 border-b border-border">
                      <User className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      <h3 className="font-medium text-main">
                        Personal Information
                      </h3>
                    </div>
                    <div className="max-sm:grid-cols-1 grid grid-cols-3 gap-3">
                      <Field
                        label="First Name"
                        htmlFor="first_name"
                        required
                        error={validation.first_name}
                      >
                        <Input
                          id="first_name"
                          value={formData.first_name}
                          onChange={(e) =>
                            handleInputChange(
                              "first_name",
                              e.target.value.trim(),
                            )
                          }
                          maxLength={MAX_TEXT_FIELD_LENGTH}
                          placeholder="First name"
                          className="h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
                        />
                      </Field>
                      <Field
                        label="Middle Name"
                        htmlFor="middle_name"
                        error={validation.middle_name}
                      >
                        <Input
                          id="middle_name"
                          value={formData.middle_name}
                          onChange={(e) =>
                            handleInputChange(
                              "middle_name",
                              e.target.value.trim(),
                            )
                          }
                          maxLength={MAX_TEXT_FIELD_LENGTH}
                          placeholder="Middle name"
                          className="h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
                        />
                      </Field>
                      <Field label="Last Name" htmlFor="last_name" error={validation.last_name}>
                        <Input
                          id="last_name"
                          value={formData.last_name}
                          onChange={(e) =>
                            handleInputChange(
                              "last_name",
                              e.target.value.trim(),
                            )
                          }
                          maxLength={MAX_TEXT_FIELD_LENGTH}
                          placeholder="Last name"
                          className="h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
                        />
                      </Field>
                    </div>
                  </div>

                  {/* Contact Information */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 pb-1 border-b border-border">
                      <Phone className="h-4 w-4 text-green-600 dark:text-green-400" />
                      <h3 className="font-medium text-main">
                        Contact Information
                      </h3>
                    </div>
                    <div className="max-sm:grid-cols-1 grid grid-cols-2 gap-3">
                      <Field
                        label="Email"
                        htmlFor="users_business_email"
                        required
                        error={validation.users_business_email}
                      >
                        <Input
                          id="users_business_email"
                          type="email"
                          value={formData.users_business_email}
                          onChange={(e) =>
                            handleInputChange(
                              "users_business_email",
                              e.target.value.trim(),
                            )
                          }
                          maxLength={MAX_TEXT_FIELD_LENGTH}
                          placeholder="user@norbik.com"
                          className="h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
                        />
                      </Field>
                      <Field
                        label="Phone Number"
                        htmlFor="phone_number"
                        error={validation.phone_number}
                      >
                        <PhoneNumberInput
                          value={formData.phone_number}
                          onChange={(value) => {
                            handleInputChange("phone_number", value);
                            setValidation((prev) => ({
                              ...prev,
                              phone_number: "",
                            }));
                          }}
                          placeholder="Phone number"
                          className="h-9 bg-background"
                          defaultCountry="IN"
                        />
                      </Field>
                    </div>
                  </div>

                  <Field label="Profile Image">

                    <div className="flex items-center gap-2">

                      {/* VIEW BUTTON */}
                      {(formData.documents?.length > 0 || formData.profile_image) && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button
                              type="button"
                              className="h-9 w-9 border border-primary/20 bg-primary/20 hover:bg-primary/10 rounded-md flex items-center justify-center transition-colors"
                            >
                              <Eye className="h-4 w-4 text-primary" />
                            </button>
                          </DropdownMenuTrigger>

                          <DropdownMenuContent align="end" className="w-[300px] p-4 rounded-xl shadow-xl bg-background border">
                            <div className="flex items-center gap-2 mb-3 pb-2 border-b">
                              <FileText className="h-4 w-4 text-main" />
                              <span className="text-sm font-semibold">Profile Image</span>
                            </div>

                            <div className="flex items-center gap-3 p-2 hover:bg-muted rounded-md">
                              <div className="w-8 h-8 bg-primary/20 rounded overflow-hidden flex items-center justify-center">
                                {(formData.documents?.[0]?.previewUrl || formData.profile_image) ? (
                                  <img
                                    src={
                                      formData.documents?.[0]?.previewUrl ||
                                      `${process.env.NEXT_PUBLIC_API_URL}${formData.profile_image}`
                                    }
                                    alt="profile"
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <FileText className="h-4 w-4 text-primary" />
                                )}
                              </div>

                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">
                                  {formData.documents?.[0]?.name || "Current Profile Image"}
                                </p>
                              </div>

                              <div className="flex items-center gap-1">
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipProvider>
                                      <Tooltip>
                                        <TooltipTrigger asChild>
                                          <button
                                            type="button"
                                            onClick={(e) => {
                                              e.stopPropagation();

                                              const base64 = formData.documents?.[0]?.base64;

                                              // NA-3557: an existing user's file is stored on the server (profile_image path),
                                              // not in documents[0], so open that file instead of returning silently.
                                              if (!base64 && formData.profile_image) {
                                                window.open(
                                                  `${process.env.NEXT_PUBLIC_API_URL}${formData.profile_image}`,
                                                  "_blank",
                                                  "noopener,noreferrer"
                                                );
                                                return;
                                              }

                                              if (!base64) return;

                                              const newWindow = window.open();

                                              if (newWindow) {
                                                newWindow.document.write(`
        <iframe 
          src="${base64}" 
          frameborder="0" 
          style="width:100%;height:100%;" 
          allowfullscreen
        ></iframe>
      `);
                                              }
                                            }}
                                            className="w-8 h-8 bg-primary/10 hover:bg-primary/20 rounded flex items-center justify-center transition-colors"
                                          >
                                            <Eye className="h-4 w-4 text-primary" />
                                          </button>
                                        </TooltipTrigger>

                                        <TooltipContent>
                                          <p>View</p>
                                        </TooltipContent>
                                      </Tooltip>
                                    </TooltipProvider>
                                    <TooltipContent><p>View</p></TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>

                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setFormData((prev: any) => ({
                                            ...prev,
                                            documents: [],
                                            profile_image: null,
                                          }));
                                        }}
                                        className="w-8 h-8 bg-red-100 dark:bg-red-900/30 hover:bg-red-200 dark:hover:bg-red-900/60 rounded flex items-center justify-center transition-colors"
                                      >
                                        <Trash2 className="h-4 w-4 text-red-600 dark:text-red-400" />
                                      </button>
                                    </TooltipTrigger>
                                    <TooltipContent><p>Delete</p></TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                              </div>
                            </div>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}

                      {/* UPLOAD BUTTON */}
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png"
                        onChange={handleFileUpload}
                        className="hidden"
                        id="header-document-upload"
                      />
                      <FileUploadTooltip>
                        <label htmlFor="header-document-upload">
                          <span className="cursor-pointer inline-flex items-center gap-2 h-9 px-3 rounded-md border border-border text-sm font-medium bg-background hover:bg-muted transition-colors">
                            <Upload className="h-4 w-4" />
                            {(formData.documents?.length > 0 || formData?.profile_image)
                              ? "Replace Image"
                              : "Upload Image"}
                          </span>
                        </label>
                      </FileUploadTooltip>


                    </div>
                  </Field>
                </div>

                {/* Organization Information */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 pb-1 border-b border-border">
                    <Building className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                    <h3 className="font-medium text-main">
                      Organization Information
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* EMP ID */}
                    <Field label="Employee ID" htmlFor="emp_id" error={validation.emp_id}>
                      <Input
                        id="emp_id"
                        value={formData.emp_id}
                        onChange={(e) =>
                          handleInputChange("emp_id", e.target.value.trim())
                        }
                        maxLength={MAX_TEXT_FIELD_LENGTH}
                        placeholder="Employee ID"
                        className="h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
                      />
                    </Field>

                    {/*  DEPT*/}
                    <Field label="Department" htmlFor="department_id">

                      <ShadCNSelect
                        value={
                          formData.department_id
                            ? {
                              value: String(formData.department_id),
                              label:
                                departmentOption.find(
                                  (d) => String(d.value) === String(formData.department_id)
                                )?.label || "",
                            }
                            : null
                        }
                        onChange={(option: any) =>
                          handleInputChange("department_id", option?.value || "")
                        }
                        options={departmentOption.map((dept) => ({
                          value: String(dept.value),
                          label: dept.label,
                        }))}
                        placeholder="Select department"
                        multi={false}
                        creatable={false}
                        showClearOption
                      />
                    </Field>

                    {/* DESG */}
                    <Field label="Designation" htmlFor="designation_id">



                      <ShadCNSelect
                        value={
                          formData.designation_id
                            ? {
                              value: String(formData.designation_id),
                              label:
                                designationOptions.find(
                                  (d) => String(d.value) === String(formData.designation_id)
                                )?.label || "",
                            }
                            : null
                        }
                        onChange={(option: any) =>
                          handleInputChange("designation_id", option?.value || "")
                        }
                        options={designationOptions.map((deg) => ({
                          value: String(deg.value),
                          label: deg.label,
                        }))}
                        placeholder={
                          designationLoading
                            ? "Loading designations..."
                            : designationOptions.length === 0
                              ? "Select department first"
                              : "Select designation"
                        }
                        isDisabled={
                          designationLoading || designationOptions.length === 0
                        }
                        multi={false}
                        creatable={false}
                        showClearOption
                      />
                    </Field>

                    {/* ================= ROLE ================= */}
                    <Field label="Role" htmlFor="role_id" required error={validation.role_id}>


                      {formData.role_id && Number(formData.role_id) === SUPER_ADMIN_ROLE_ID && userId ? (
                        // ✅ Edit mode + Super Admin → show label only
                        <div className="h-9 px-3 flex items-center rounded-md 
bg-muted border border-border text-sm text-foreground">
                          {
                            filteredRoles.find(
                              (role) => String(role.value) === String(formData.role_id)
                            )?.label || "—"
                          }
                        </div>
                      ) : (
                        // ✅ Normal dropdown
                        <ShadCNSelect
                          value={
                            formData.role_id
                              ? filteredRoles
                                .map((role) => ({
                                  value: String(role.value),
                                  label: role.label,
                                }))
                                .find((opt) => opt.value === String(formData.role_id)) || null
                              : null
                          }
                          onChange={(option: any) =>
                            handleInputChange("role_id", option?.value || "")
                          }
                          options={filteredRoles.map((role) => ({
                            value: String(role.value),
                            label: role.label,
                          }))}
                          placeholder="Select role"
                          isDisabled={isSuperAdmin}
                          multi={false}
                          creatable={false}
                          showClearOption
                        />
                      )}
                    </Field>
                    {/* ================= BRANCH ================= */}
                    <Field label="Branch" htmlFor="branch_id" required error={validation.branch_id}>
                      <ShadCNSelect
                        showClearOption
                        value={
                          formData.branch_id
                            ? organizationBranches
                              .map((branch) => ({
                                value: String(branch.value),
                                label: branch.label,
                              }))
                              .find((opt) => opt.value === String(formData.branch_id)) || null
                            : null
                        }
                        onChange={(option: any) =>
                          handleInputChange("branch_id", option?.value || "")
                        }
                        options={organizationBranches.map((branch) => ({
                          value: String(branch.value),
                          label: branch.label,
                        }))}
                        placeholder="Select branch"
                        multi={false}
                        creatable={false}
                      />
                    </Field>

                    <Field label="Branches Accessible">


                      <ShadCNSelect
                        value={
                          Array.isArray(formData.branch_access)
                            ? organizationBranches
                              .map((branch) => ({
                                value: String(branch.value),
                                label: branch.label,
                              }))
                              .filter((opt) =>
                                formData.branch_access.map(String).includes(opt.value)
                              )
                            : []
                        }
                        onChange={(options: any) =>
                          handleInputChange(
                            "branch_access",
                            options?.map((opt: any) => opt.value) || []
                          )
                        }
                        options={organizationBranches.map((branch) => ({
                          value: String(branch.value),
                          label: branch.label,
                        }))}
                        placeholder="Select Branches Accessible"
                        multi={true}          // ✅ important
                        creatable={false}     // change to true if you want add-new
                      />
                    </Field>

                    <div className="flex items-center gap-2">
                      <Checkbox
                        id="is_department_head"
                        checked={formData.is_department_head}
                        onCheckedChange={(checked) =>
                          handleInputChange(
                            "is_department_head",
                            checked === true,
                          )
                        }
                        className="border-border"
                      />
                      <Label
                        htmlFor="is_department_head"
                        className="text-sm font-medium cursor-pointer"
                      >
                        Is the user a department head?
                      </Label>
                    </div>
                  </div>
                </div>
                {!view && !userId && (
                  <>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 pb-1 border-b border-border">
                        <RefreshCcwDot className="h-4 w-4 text-green-600 dark:text-green-400" />
                        <h3 className="font-medium text-main">
                          Password Settings
                        </h3>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <div className="flex gap-2">
                            <Checkbox
                              id="force_password_change_first_login"
                              checked={
                                formData.force_password_change_first_login
                              }
                              onCheckedChange={(checked) =>
                                handleInputChange(
                                  "force_password_change_first_login",
                                  checked === true,
                                )
                              }
                              className="border-border shrink-0 mt-0.5"
                            />

                            <Label
                              htmlFor="force_password_change_first_login"
                              className="text-sm font-medium cursor-pointer leading-snug break-words"
                            >
                              Require user to change password on first login
                            </Label>
                          </div>

                          <div className="flex gap-2">
                            <Checkbox
                              id="auto_generate_password"
                              checked={formData.auto_generate_password}
                              onCheckedChange={(checked) =>
                                handleInputChange(
                                  "auto_generate_password",
                                  checked === true,
                                )
                              }
                              className="border-border shrink-0"
                            />

                            <Label
                              htmlFor="auto_generate_password"
                              className="text-sm font-medium cursor-pointer leading-snug break-words mb-0.5"
                            >
                              Automatically Create Strong Password
                            </Label>
                          </div>

                          <div className="pl-0">
                            <div className="max-xl:flex-wrap flex items-center gap-2">
                              <p className="text-xs text-main mt-1 pl-6">
                                You can enter a custom password or generate a
                                strong one automatically.
                              </p>
                              {/* PASSWORD INPUT */}

                              {/* COPY */}

                              <Input
                                id="generated_password"
                                type="text"
                                ref={passwordInputRef}
                                value={generatedPassword}
                                onChange={(e) => {
                                  const value = e.target.value;
                                  setGeneratedPassword(value);
                                  setValidation((prev) => ({
                                    ...prev,
                                    password: passwordError(value) || "",
                                  }));
                                }}
                                minLength={8}
                                maxLength={MAX_PASSWORD_LENGTH}
                                placeholder="Enter or generate password"
                                className="h-9 border border-border font-mono focus:border-primary focus:ring-1 focus:ring-primary"
                              />

                              <Button type="button" onClick={copyPassword}>
                                Copy
                              </Button>

                              {/* GENERATE */}
                              <Button
                                type="button"
                                variant="outline"
                                className="flex items-center gap-2"
                                onClick={() => {
                                  setGeneratedPassword(generatePassword());
                                  setValidation((prev) => ({
                                    ...prev,
                                    password: "",
                                  }));
                                }}
                              >
                                <RefreshCcw className="h-4 w-4" />
                                Generate
                              </Button>
                            </div>
                            {validation.password && (
                              <p className="text-red-500 text-sm pl-6">
                                {validation.password}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                <div className="flex items-center space-x-2 mt-4"></div>
              </div>
            </div>
            <DialogFooter className="mt-4 pt-3 border-t border-border">
              <CancelActionButton type="button" onClick={handleClose} disabled={isSubmitting}>
                {view ? "Close" : "Cancel"}
              </CancelActionButton>

              {!view && !userId && (
                <CreateActionButton
                  type="submit"
                  name="submitMode"
                  value="create"

                  disabled={isSubmitting}
                >
                  {isSubmitting && submitMode === "create" ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                      Creating User...
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      Create User
                    </>
                  )}
                </CreateActionButton>
              )}

              {!view && (
                <Button
                  type="submit"
                  name="submitMode"
                  value="invite"
                  disabled={isSubmitting}
                >
                  {isSubmitting && submitMode === "invite" ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                      {userId ? "Updating User..." : "Sending Invitation..."}
                    </>
                  ) : userId ? (
                    "Update User"
                  ) : (
                    <>
                      <Mail className="h-4 w-4" />
                      Send Invitation
                    </>
                  )}
                </Button>
              )}
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default UserAddEditView;
