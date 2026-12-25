"use client";
import { Button } from "@/app/(common)/(components)/(models)/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/app/(common)/(components)/(models)/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/app/(common)/(components)/(models)/dropdown-menu";
import { FileUploadTooltip } from "@/app/(common)/(components)/(models)/tooltips";
import { DOCUMENT_UPLOAD_RULES, validateFiles } from "@/shared/utils/imageValidator";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/app/(common)/(components)/(models)/card";
import { Input } from "@/app/(common)/(components)/(models)/input";
import { Label } from "@/app/(common)/(components)/(models)/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/(common)/(components)/(models)/select";
import { Textarea } from "@/app/(common)/(components)/(models)/textarea";
import { RoutePermissionGuard } from "@/app/permissions/RoutePermissionGuard";
import { hasCreateAccess, hasViewAccess } from "@/shared/utils/permissionChecks";
import {
  Eye,
  FileText,
  History,
  RotateCw,
  Send,
  Trash2,
  Upload,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { ShadCNSelect } from "@/app/(common)/(components)/(models)/dropdowns";
import { submitSupportTicket } from "../Api/supportApi";
import { RequiredMark } from "@/app/(common)/(components)/(models)/inputs";
interface SupportTicketFormProps {
  loginUserEmail: string;
  ticketForm: any;
  setTicketForm: (data: any) => void;

  showOtherEmailMode: boolean;
  setShowOtherEmailMode: (v: boolean) => void;

  emailDropdownOpen: boolean;
  setEmailDropdownOpen: (v: boolean) => void;

  suggestedContacts: any[];

  setShowTicketHistoryModal: (v: boolean) => void;
  onTicketSubmitted?: () => void;
}

export default function SupportTicketForm({
  loginUserEmail,
  ticketForm,
  setTicketForm,
  showOtherEmailMode,
  setShowOtherEmailMode,
  emailDropdownOpen,
  setEmailDropdownOpen,
  suggestedContacts,
  setShowTicketHistoryModal,
  onTicketSubmitted,
}: SupportTicketFormProps) {

  const [isSubmitting, setIsSubmitting] = useState(false);
  const attachmentInputRef = useRef<HTMLInputElement>(null);

  // ======================
  // Validation Errors
  // ======================

  const [errors, setErrors] = useState<any>({});

  // NA-2805: a native <input type="file"> keeps showing the chosen file even
  // after state is cleared — changing its key remounts it empty.
  const [fileInputKey, setFileInputKey] = useState(0);

  // Back to the same state the page opens with: the user's own email
  // pre-filled, everything else (including the attachment) empty.
  const resetTicketForm = () => {
    setTicketForm({
      email: loginUserEmail,
      subject: "",
      category: "",
      priority: "",
      description: "",
      attachments: [],
    });
    setErrors({});
    setShowOtherEmailMode(false);
    setEmailDropdownOpen(false);
    setFileInputKey((k) => k + 1);
  };

  // ======================
  // Form Validation
  // ======================

  const validateForm = () => {
    const newErrors: any = {};

    // ======================
    // Email Validation
    // ======================

    if (!ticketForm.email?.trim()) {
      newErrors.email = "Email is required";
    } else if (
      !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(ticketForm.email)
    ) {
      newErrors.email = "Invalid email address";
    }

    // ======================
    // Subject Validation
    // ======================

    const subject = ticketForm.subject?.trim() || "";
    if (!subject) {
      newErrors.subject = "Subject is required";
    } else if (subject.length < 3 || subject.length > 255) {
      newErrors.subject = "Subject must be between 3 and 255 characters";
    } else if (!/\p{L}/u.test(subject)) {
      newErrors.subject = "Subject must include at least one letter";
    }

    // ======================
    // Category Validation
    // ======================

    if (!ticketForm.category?.trim()) {
      newErrors.category = "Category is required";
    }

    // ======================
    // Priority Validation
    // ======================

    if (!ticketForm.priority?.trim()) {
      newErrors.priority = "Priority is required";
    }

    // ======================
    // Description Validation
    // ======================

    const description = ticketForm.description?.trim() || "";
    if (!description) {
      newErrors.description = "Description is required";
    } else if (description.length < 10 || description.length > 2000) {
      newErrors.description =
        "Description must be between 10 and 2000 characters";
    } else if (!/\p{L}/u.test(description)) {
      newErrors.description = "Description must include at least one letter";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();

    // ======================
    // Validate Form
    // ======================

    const isValid = validateForm();

    if (!isValid) {
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();

      // Append all fields
      formData.append("email", ticketForm.email);
      formData.append("subject", ticketForm.subject.trim());
      formData.append("category", ticketForm.category);
      formData.append("priority", ticketForm.priority);
      formData.append("description", ticketForm.description.trim());

      // Append file if selected
      if (ticketForm.attachments?.[0]) {
        formData.append("attachment", ticketForm.attachments[0]);
      }

      // Send to API
      await submitSupportTicket(formData);
      // Keep the signed-in user's email prefilled after a successful submit.
      resetTicketForm();
      onTicketSubmitted?.();

      toast.success("Support ticket submitted successfully");
    } catch (err: any) {
      toast.error(err.message || "Failed to submit ticket");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* Create New Ticket - Full Width */}
      <RoutePermissionGuard
        moduleName="Help & Support"
        submoduleName="Support Tickets"
      >
        <Card>
          <CardHeader>
            <div className="max-xl:flex-wrap max-xl:gap-2 flex items-start justify-between">
              <div>
                <CardTitle>Support Ticket Details</CardTitle>
                <CardDescription>
                  Provide detailed information about your issue
                </CardDescription>
              </div>

              {hasViewAccess("Help & Support", "Support Tickets") && (
                <Button
                  onClick={() => setShowTicketHistoryModal(true)}
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                >
                  <History className="h-4 w-4" />
                  See Support Ticket History
                </Button>
              )}
            </div>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmitTicket} className="space-y-4">
              {/* EMAIL + SUBJECT */}
              <div className="max-sm:grid-cols-1 grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>
                    Email ID <RequiredMark />
                  </Label>

                  <Input
                    type="email"
                    placeholder="Enter email"
                    value={ticketForm.email}

                    onChange={(e) => {
                      setTicketForm({ ...ticketForm, email: e.target.value });

                      if (errors.email) {
                        setErrors((prev: any) => ({
                          ...prev,
                          email: "",
                        }));
                      }
                    }}
                    className="h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
                    style={{
                      borderWidth: "1px",
                      borderColor: "var(--border-input)",
                      borderRadius: "0.5rem",
                    }}
                  />

                  {errors.email && (
                    <p className="text-xs text-red-500">{errors.email}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subject">
                    Subject <RequiredMark />
                  </Label>
                  <Input
                    id="subject"
                    placeholder="Enter Subject"
                    value={ticketForm.subject}
                    maxLength={255}

                    onChange={(e) => {
                      setTicketForm({ ...ticketForm, subject: e.target.value });

                      if (errors.subject) {
                        setErrors((prev: any) => ({
                          ...prev,
                          subject: "",
                        }));
                      }
                    }}
                    className="h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
                    style={{
                      borderWidth: "1px",
                      borderColor: "var(--border-input)",
                      borderRadius: "0.5rem",
                    }}
                  />
                  {errors.subject && (
                    <p className="text-xs text-red-500">{errors.subject}</p>
                  )}
                </div>
              </div>

              {/* CATEGORY + PRIORITY */}
              <div className="max-sm:grid-cols-1 grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">
                    Category <RequiredMark />
                  </Label>
                  <ShadCNSelect
                    value={
                      ticketForm.category
                        ? {
                            value: ticketForm.category,
                            label:
                              ({
                                technical: "Technical Issue",
                                general: "General Question",
                                billing: "Billing",
                                feature: "Feature Request",
                                bug: "Bug Report",
                              } as Record<string, string>)[ticketForm.category] || ticketForm.category,
                          }
                        : null
                    }
                    onChange={(option: any) => {
                      setTicketForm({
                        ...ticketForm,
                        category: option?.value || "",
                      });

                      if (errors.category) {
                        setErrors((prev: any) => ({
                          ...prev,
                          category: "",
                        }));
                      }
                    }}
                    options={[
                      { value: "technical", label: "Technical Issue" },
                      { value: "general", label: "General Question" },
                      { value: "billing", label: "Billing" },
                      { value: "feature", label: "Feature Request" },
                      { value: "bug", label: "Bug Report" },
                    ]}
                    placeholder="Select category"
                    multi={false}
                    // showClearOption
                    className="h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                  {errors.category && (
                    <p className="text-xs text-red-500">{errors.category}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="priority">
                    Priority <RequiredMark />
                  </Label>
                  <Select
                    value={ticketForm.priority}
                    onValueChange={(value) => {
                      setTicketForm({ ...ticketForm, priority: value });
                      if (errors.priority) {
                        setErrors((prev: any) => ({
                          ...prev,
                          priority: "",
                        }));
                      }
                    }}
                  >
                    <SelectTrigger
                      id="priority"
                      className="h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
                      style={{
                        borderWidth: "1px",
                        borderColor: "var(--border-input)",
                        borderRadius: "0.5rem",
                      }}
                    >
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.priority && (
                    <p className="text-xs text-red-500">{errors.priority}</p>
                  )}
                </div>
              </div>

              {/* DESCRIPTION */}
              <div className="space-y-2">
                <Label htmlFor="description">
                  Description <RequiredMark />
                </Label>
                <Textarea
                  id="description"
                  placeholder="Please provide detailed information about your issue..."
                  value={ticketForm.description}
                  maxLength={2000}

                  onChange={(e) => {
                    setTicketForm({
                      ...ticketForm,
                      description: e.target.value,
                    });

                    if (errors.description) {
                      setErrors((prev: any) => ({
                        ...prev,
                        description: "",
                      }));
                    }
                  }}
                  rows={5}
                  style={{
                    borderWidth: "1px",
                    borderColor: "var(--border-input)",
                    borderRadius: "0.5rem",
                  }}
                />
                {errors.description && (
                  <p className="text-xs text-red-500">{errors.description}</p>
                )}
              </div>

              {/* ATTACHMENTS */}
              <div className="space-y-2">
                <Label htmlFor="attachments">Attachments (Optional)</Label>
                <input
                  key={fileInputKey}
                  id="attachments"
                  ref={attachmentInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;

                    const extension = file.name.split(".").pop()?.toLowerCase();
                    if (
                      !["jpg", "jpeg", "png", "pdf"].includes(extension || "")
                    ) {
                      toast.error("Only JPG, PNG, and PDF files are allowed.");
                      return;
                    }

                    // Same size limits as every other document upload
                    const { errors } = validateFiles([file], {
                      rules: DOCUMENT_UPLOAD_RULES,
                    });
                    if (errors.length) {
                      toast.error(errors.join(" • "));
                      e.target.value = "";
                      return;
                    }

                    setTicketForm({ ...ticketForm, attachments: [file] });
                  }}
                />

                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-3">
                    {ticketForm.attachments?.length > 0 && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-9 w-9 border border-primary/20 bg-primary/10 hover:bg-primary/20"
                            aria-label="View document"
                          >
                            <Eye className="h-4 w-4 text-primary" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="start"
                          className="w-[300px] p-4 rounded-xl shadow-xl bg-white dark:bg-gray-800 border"
                        >
                          <div className="flex items-center gap-2 mb-3 pb-2 border-b">
                            <FileText className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                            <span className="text-sm font-semibold">Document</span>
                          </div>
                          <div className="flex items-center gap-3 p-2 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-md group">
                            <div className="w-8 h-8 bg-primary/20 rounded flex items-center justify-center">
                              <FileText className="h-4 w-4 text-primary" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">
                                {ticketForm.attachments[0].name}
                              </p>
                            </div>
                            <div className="flex items-center gap-1">
                              <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      window.open(
                                        URL.createObjectURL(ticketForm.attachments[0]),
                                        "_blank",
                                      )
                                    }
                                    className="w-8 h-8 rounded bg-primary/10 hover:bg-primary/20 flex items-center justify-center transition-colors"
                                  >
                                    <Eye className="h-4 w-4 text-primary" />
                                  </button>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>View</p>
                                </TooltipContent>
                              </Tooltip>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setTicketForm({ ...ticketForm, attachments: [] });
                                      setFileInputKey((k) => k + 1);
                                    }}
                                    className="w-8 h-8 rounded bg-red-100 dark:bg-red-900/30 hover:bg-red-200 dark:hover:bg-red-900/60 flex items-center justify-center transition-colors"
                                  >
                                    <Trash2 className="h-4 w-4 text-red-600 dark:text-red-400" />
                                  </button>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>Delete</p>
                                </TooltipContent>
                              </Tooltip>
                              </TooltipProvider>
                            </div>
                          </div>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                    <FileUploadTooltip>
                      <label htmlFor="attachments">
                        <Button variant="outline" size="sm" asChild className="h-9">
                          <span className="cursor-pointer flex items-center gap-2">
                            <Upload className="h-4 w-4" />
                            {ticketForm.attachments?.length > 0
                              ? "Replace Document"
                              : "Upload Document"}
                          </span>
                        </Button>
                      </label>
                    </FileUploadTooltip>
                  </div>

                </div>
              </div>

              {/* Reset on the left, Submit on the right */}
              <div className="max-xl:flex-wrap flex justify-between gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    resetTicketForm();
                    toast.success("Form reset successfully");
                  }}
                >
                  <RotateCw className="h-4 w-4" />
                  Reset Form
                </Button>

                {hasCreateAccess("Help & Support", "Support Tickets") && (
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-brand-primary 
 
 cursor-pointer
 disabled:opacity-70 
 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4 mr-2" />
                        Submit Ticket
                      </>
                    )}
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </RoutePermissionGuard>
    </>
  );
}
