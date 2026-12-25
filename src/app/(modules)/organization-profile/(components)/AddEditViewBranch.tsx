"use client";
import { ActiveStatusBadge } from "@/app/(common)/(components)/(models)/badges";
import { CancelActionButton } from "@/app/(common)/(components)/(models)/buttons";
import { Button } from "@/app/(common)/(components)/(models)/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/app/(common)/(components)/(models)/dialog";
import { Input } from "@/app/(common)/(components)/(models)/input";
import { Label } from "@/app/(common)/(components)/(models)/label";
import { Textarea } from "@/app/(common)/(components)/(models)/textarea";
import { COUNTRYIES } from "@/constants/countries";
import { INDIAN_STATES } from "@/constants/indianStates";
import { useCount } from "@/app/(modules)/contexts/CountContext";
import {
  Building,
  Eye,
  Pencil,
  Plus,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { ShadCNSelect } from "@/app/(common)/(components)/(models)/dropdowns";

import { Checkbox } from "@/app/(common)/(components)/(models)/checkbox";
import {
  checkActiveHeadBranchExists,
  createOrgBranch,
  getBranchById,
  updateBranchById,
} from "@/services/branchApi"; // Replace with your actual API functions
import { CLEARFORM, CLEARVALIDATION } from "../constants";
import { formatAddress } from "../utils";
import { Field } from "@/app/(common)/(components)/(models)/inputs";

// ─── component ────────────────────────────────────────────────────────────────
const BranchAddEditView = ({
  open,
  onOpenChange,
  branchId,
  view,
  refreshList,
  refreshList2,
  setRestrictionRefreshKey,
}: {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  branchId?: number | string | null;
  view?: boolean;
  refreshList: () => void;
  refreshList2?: () => void;
  setRestrictionRefreshKey?: React.Dispatch<React.SetStateAction<number>>;
}) => {
  const [formData, setFormData] = useState<any>(CLEARFORM);
  const [validation, setValidation] = useState(CLEARVALIDATION);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasActiveHeadBranch, setHasActiveHeadBranch] = useState(false);

  const { increment } = useCount();

  // ── Is there already a head branch? ──────────────────────────────────────
  useEffect(() => {
    if (!open) return;

    checkActiveHeadBranchExists()
      .then((res) => setHasActiveHeadBranch(res?.hasActiveHeadBranch ?? false))
      .catch((err) => console.error("check head branch error:", err));
  }, [open, branchId]);

  // ── Load branch data for edit/view ────────────────────────────────────────
  useEffect(() => {
    if (!open) return;

    if (branchId) {
      getBranchById(branchId)
        .then((data) => {
          const isThisBranchHead = data?.occupancy_type === "head_office";
          setFormData({
            ...CLEARFORM,
            branch_name: data?.branch_name || "",
            is_head_branch: isThisBranchHead,
            contact_number: data?.contact_number || null,
            branch_email: data?.branch_email || "",
            branch_street: data?.branch_street || "",
            branch_landmark: data?.branch_landmark || "",
            city: data?.city || "",
            state: data?.state || "",
            pincode: data?.pincode || null,
            country: data?.country || "",
            is_active: data?.is_active ?? 1,
            occupancy_type: data?.occupancy_type || "",
          });
        })
        .catch(() => toast.error("Failed to fetch branch details"));
    } else {
      setFormData(CLEARFORM);
      setValidation(CLEARVALIDATION);
    }
  }, [branchId, open]);

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleClose = () => {
    setFormData(CLEARFORM);
    setValidation(CLEARVALIDATION);
    onOpenChange?.(false);
  };

  const handleInputChange = (field: keyof typeof CLEARFORM, value: any) => {
    setFormData((prev: any) => ({ ...prev, [field]: value }));

    // Inline validation
    let error = "";
    if (field === "branch_name") {
      if (!value) error = "Branch Name is required.";
      else if (value.length < 2)
        error = "Branch Name must be at least 2 characters.";
      else if (/^\d/.test(value))
        error = "Branch Name must not start with a number.";
    } else if (
      field === "branch_email" &&
      value &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
    ) {
      error = "Invalid email format.";
    } else if (field === "contact_number" && value) {
      if (!/^\d{10}$/.test(value.replace(/\D/g, "")))
        error = "Phone must be exactly 10 digits.";
    } else if (field === "pincode" && value) {
      if (!/^[1-9][0-9]{5}$/.test(String(value).replace(/\D/g, "")))
        error = "Enter a valid 6-digit pincode.";
    } else if (field === "city" && value && !/^[A-Za-z\s]+$/.test(value)) {
      error = "City must contain only letters.";
    }
    setValidation((prev) => ({ ...prev, [field]: error }));
  };

  const validateForm = (): boolean => {
    const errors = { ...CLEARVALIDATION };
    let valid = true;

    if (!formData.branch_name) {
      errors.branch_name = "Branch Name is required.";
      valid = false;
    } else if (formData.branch_name.length < 2) {
      errors.branch_name = "Minimum 2 characters.";
      valid = false;
    } else if (/^\d/.test(formData.branch_name)) {
      errors.branch_name = "Must not start with a number.";
      valid = false;
    }

    if (
      formData.branch_email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.branch_email)
    ) {
      errors.branch_email = "Invalid email format.";
      valid = false;
    }

    if (formData.contact_number) {
      if (!/^\d{10}$/.test(formData.contact_number.replace(/\D/g, ""))) {
        errors.contact_number = "Phone must be exactly 10 digits.";
        valid = false;
      }
    }

    if (formData.pincode) {
      if (
        !/^[1-9][0-9]{5}$/.test(String(formData.pincode).replace(/\D/g, ""))
      ) {
        errors.pincode = "Enter a valid 6-digit pincode.";
        valid = false;
      }
    }

    if (formData.city && !/^[A-Za-z\s]+$/.test(formData.city)) {
      errors.city = "City must contain only letters.";
      valid = false;
    }

    setValidation(errors);
    return valid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (view) return;

    if (!validateForm()) {
      toast.warning("Please fix the errors in the form.");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        ...formData,
        occupancy_type: formData.is_head_branch
          ? "head_office"
          : formData.occupancy_type || "branch",
        is_head_branch: !!formData.is_head_branch,
      };

      const result = branchId
        ? await updateBranchById(payload, branchId)
        : await createOrgBranch(payload);

      if (result?.status === 200 || result?.status === 201 || result?.success) {
        toast.success(
          result?.message || (branchId ? "Branch updated" : "Branch created")
        );

        refreshList();
        increment("branches");
        refreshList2?.();
        setRestrictionRefreshKey?.((prev) => prev + 1);

        handleClose();
      } else {
        toast.warning(result?.message || "Something went wrong");
      }
    } catch (error: any) {
      toast.error(
        error?.message || `Failed to ${branchId ? "update" : "create"} branch`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const dialogTitle = view
    ? "View Branch"
    : branchId
      ? "Edit Branch"
      : "Add New Branch";

  const dialogDescription = view
    ? "Complete information about the selected branch."
    : branchId
      ? "Update branch details."
      : "Create a new branch with its address.";

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <>
      <Dialog
        open={open}
        onOpenChange={(value) => {
          if (!value) handleClose();
        }}
      >
        {" "}
        <DialogContent className="!w-[50rem] !max-w-[90vw] max-h-[95vh]">
          <DialogHeader className="pb-3">
            <DialogTitle className="flex items-center gap-2">
              {view ? (
                <Eye className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              ) : (
                <Building className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              )}
              {dialogTitle}
            </DialogTitle>
            <DialogDescription>{dialogDescription}</DialogDescription>
          </DialogHeader>

          {/* ── VIEW MODE ── */}
          {view && branchId ? (
            <div className="overflow-y-auto max-h-[calc(95vh-150px)] pr-2 p-1">
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm font-medium text-main">
                      Branch Name
                    </p>
                    <p className="font-semibold">
                      {formData.branch_name || "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-main">
                      Branch Type
                    </p>
                    <p className="font-semibold">
                      {formData.is_head_branch ? "Head Branch" : "Branch"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-main">
                      Status
                    </p>
                    <ActiveStatusBadge isActive={formData.is_active} hover={false} />
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium text-main">
                    Address
                  </p>
                  <p className="font-semibold">{formatAddress(formData)}</p>
                </div>

              </div>

              <DialogFooter className="mt-4 pt-3 border-t">
                <Button variant="outline" className="gap-2 bg-background hover:bg-muted" onClick={handleClose}>
                  Close
                </Button>
              </DialogFooter>
            </div>
          ) : (
            /* ── ADD / EDIT FORM ── */
            <form onSubmit={handleSubmit}>
              <div className="overflow-y-auto max-h-[calc(95vh-150px)] pr-2">
                <div className="space-y-4 m-1">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* ── LEFT: Branch ── */}
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 pb-1 border-b">
                        <Building className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                        <h3 className="font-medium text-main">
                          Branch Information
                        </h3>
                      </div>

                      {/* Branch Name */}
                      <Field label="Branch Name" required error={validation.branch_name}>
                        <Input
                          value={formData.branch_name}
                          onChange={(e) =>
                            handleInputChange("branch_name", e.target.value)
                          }
                          placeholder="Enter branch name"
                          className="h-9 border border-border"
                        />
                      </Field>

                      {/* Set as Head Branch Checkbox — visible in create and edit mode when no active head branch exists */}
                      {!view && !hasActiveHeadBranch && formData.occupancy_type !== "head_office" && (
                        <div className="flex items-start space-x-2 py-1.5">
                          <Checkbox
                            id="set_as_head_branch"
                            checked={!!formData.is_head_branch}
                            onCheckedChange={(checked) =>
                              handleInputChange("is_head_branch", !!checked)
                            }
                            className="mt-0.5"
                          />
                          <div className="grid gap-1 leading-none">
                            <Label
                              htmlFor="set_as_head_branch"
                              className="text-sm font-medium cursor-pointer"
                            >
                              Set as Head Branch
                            </Label>
                            <p className="text-xs text-main">
                              There is no Head Branch existing
                            </p>
                          </div>
                        </div>

                      )}

                      {formData.occupancy_type === "head_office" && (
                        <p className="text-xs text-main">
                          This is the organization&apos;s Head Branch.
                        </p>
                      )}
                    </div>

                    {/* ── RIGHT: Address ── */}
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 pb-1 border-b">
                        <Building className="h-4 w-4 text-green-600 dark:text-green-400" />
                        <h3 className="font-medium text-main">
                          Address Information
                        </h3>
                      </div>

                      <Field label="Street" htmlFor="branch_street">
                        <Textarea
                          id="branch_street"
                          value={formData.branch_street || ""}
                          onChange={(e) => handleInputChange("branch_street", e.target.value)}
                          placeholder="Enter street"
                          className="min-h-9 border border-border"
                        />
                      </Field>
                      <Field label="Landmark" htmlFor="branch_landmark" error={validation.branch_landmark}>
                        <Input
                          id="branch_landmark"
                          value={formData.branch_landmark || ""}
                          onChange={(e) => handleInputChange("branch_landmark", e.target.value)}
                          placeholder="Enter landmark"
                          className="h-9 border border-border"
                        />
                      </Field>

                      <div className="max-sm:grid-cols-1 grid grid-cols-2 gap-4">
                        <Field label="City" htmlFor="city" error={validation.city}>
                          <Input
                            id="city"
                            value={formData.city || ""}
                            onChange={(e) => handleInputChange("city", e.target.value)}
                            placeholder="Enter city"
                            className="h-9 border border-border"
                          />
                        </Field>
                        <Field label="State" htmlFor="state" error={validation.state}>
                          <ShadCNSelect
                            className="h-9"
                            showClearOption
                            value={
                              formData.state
                                ? { value: formData.state, label: formData.state }
                                : null
                            }
                            onChange={(opt: any) => handleInputChange("state", opt?.value || "")}
                            options={INDIAN_STATES.map((s) => ({ value: s, label: s }))}
                            placeholder="Select state"
                            multi={false}
                            creatable={false}
                          />
                        </Field>
                      </div>

                      <div className="max-sm:grid-cols-1 grid grid-cols-2 gap-4">
                        <Field label="Pincode" htmlFor="pincode" error={validation.pincode}>
                          <Input
                            id="pincode"
                            value={formData.pincode || ""}
                            onChange={(e) => handleInputChange("pincode", e.target.value.replace(/\D/g, "").slice(0, 6))}
                            placeholder="Enter pincode"
                            className="h-9 border border-border"
                          />
                        </Field>
                        <Field label="Country" htmlFor="country" error={validation.country}>
                          <ShadCNSelect
                            className="h-9"
                            showClearOption
                            value={
                              formData.country
                                ? { value: formData.country, label: formData.country }
                                : null
                            }
                            onChange={(opt: any) => handleInputChange("country", opt?.value || "")}
                            options={COUNTRYIES.map((c) => ({
                              value: c.value,
                              label: c.value,
                            }))}
                            placeholder="Select country"
                            multi={false}
                            creatable={false}
                          />
                        </Field>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <DialogFooter className="mt-4 pt-3 border-t">
                <CancelActionButton
                  type="button"
                  variant="outline"
                  className="gap-2 bg-background hover:bg-muted"
                  onClick={handleClose}
                  disabled={isSubmitting}
                >
                  {null}
                  Cancel
                </CancelActionButton>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                      {branchId ? "Updating..." : "Saving..."}
                    </>
                  ) : (
                    <>
                      {branchId ? (
                        <>
                          <Pencil className="h-4 w-4 mr-2" />
                          Update Branch
                        </>
                      ) : (
                        <>
                          <Plus className="h-4 w-4 mr-2" />
                          Save Branch
                        </>
                      )}
                    </>
                  )}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

    </>
  );
};

export default BranchAddEditView;
