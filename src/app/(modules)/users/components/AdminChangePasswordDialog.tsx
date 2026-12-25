"use client";

import { CancelActionButton } from "@/app/(common)/(components)/(models)/buttons";
import { useState, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/app/(common)/(components)/(models)/dialog";
import { Button } from "@/app/(common)/(components)/(models)/button";
import { TextInput } from "@/app/(common)/(components)/(models)/TextInput";
import { Checkbox } from "@/app/(common)/(components)/(models)/checkbox";
import { KeyRound, Eye, EyeOff, Sparkles, Copy, Check, Loader2, User, Mail, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { Label } from "@/app/(common)/(components)/(models)/label";
import { generatePassword } from "@/shared/utils/generatePassword";

interface AdminChangePasswordDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  targetUser: {
    user_id: number;
    first_name?: string;
    last_name?: string;
    users_business_email?: string;
    email?: string;
    register_user_login_id?: number;
    is_active?: number | string;
    invite_status?: string;
    is_deleted?: number;
    is_primary_user?: string;
  } | null;
  onConfirm: (payload: {
    userId: number;
    newPassword: string;
    sendEmailNotification: boolean;
  }) => Promise<void>;
}

export const AdminChangePasswordDialog = ({
  open,
  onOpenChange,
  targetUser,
  onConfirm,
}: AdminChangePasswordDialogProps) => {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [sendEmailNotification, setSendEmailNotification] = useState(true);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const passwordInputRef = useRef<HTMLInputElement>(null);

  if (!targetUser) return null;

  const fullName = `${targetUser.first_name || ""} ${targetUser.last_name || ""}`.trim() || "User";
  const userEmail = targetUser.users_business_email || targetUser.email || "No email available";

  // Check user status conditions
  const isDeactivated = targetUser.is_active !== undefined && (targetUser.is_active === 0 || targetUser.is_active === "0");
  const isInvited = targetUser.invite_status === "INVITED" || targetUser.invite_status === "EXPIRED" || targetUser.invite_status === "REVOKED";
  const isDeleted = targetUser.is_deleted === 1;
  const isBlocked = isDeactivated || isInvited || isDeleted;

  let statusWarningMsg = "";
  if (isDeleted) {
    statusWarningMsg = "This user account is deleted and cannot be modified.";
  } else if (isDeactivated) {
    statusWarningMsg = "This user account is currently deactivated. Please activate the account before changing their password.";
  } else if (isInvited) {
    statusWarningMsg = `This user has not accepted their invitation yet (Status: ${targetUser.invite_status || 'INVITED'}). Please resend an invitation link instead.`;
  }

  // Password Generator function
  const handleGeneratePassword = () => {
    const password = generatePassword("!@#$%^&*");
    setNewPassword(password);
    setConfirmPassword(password);
    setError("");
  };

  const handleCopyPassword = async () => {
    const value = newPassword || passwordInputRef.current?.value;
    if (!value) return;

    let success = false;

    // 1. Try modern navigator.clipboard
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
        success = true;
      }
    } catch {
      success = false;
    }

    // 2. Fallback: textarea within current active modal container (so focus trap doesn't block it)
    if (!success && typeof document !== "undefined") {
      try {
        const dialogContent = document.querySelector('[data-slot="dialog-content"]') || document.body;
        const textArea = document.createElement("textarea");
        textArea.value = value;
        textArea.style.position = "fixed";
        textArea.style.left = "-9999px";
        textArea.style.top = "-9999px";
        textArea.style.opacity = "0";
        textArea.setAttribute("aria-hidden", "true");
        dialogContent.appendChild(textArea);
        textArea.focus();
        textArea.select();
        textArea.setSelectionRange(0, value.length);
        success = document.execCommand("copy");
        dialogContent.removeChild(textArea);
      } catch (err) {
        console.error("Fallback copy error:", err);
      }
    }

    if (success) {
      setCopied(true);
      toast.success("Password copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } else {
      toast.error("Failed to copy password to clipboard");
    }
  };

  const handlePasteToConfirm = async () => {
    if (newPassword) {
      setConfirmPassword(newPassword);
      setError("");
      toast.success("Password applied to Confirm Password");
      return;
    }

    // If newPassword isn't set, try reading from clipboard
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.readText) {
        const text = await navigator.clipboard.readText();
        if (text) {
          setConfirmPassword(text);
          setError("");
          toast.success("Pasted from clipboard");
        }
      }
    } catch {
      // Ignored
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!newPassword) {
      setError("New password is required");
      return;
    }
    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(newPassword)) {
      setError("Password must contain uppercase, lowercase, and number");
      return;
    }
    if (!confirmPassword) {
      setError("Please confirm your password");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    try {
      setLoading(true);
      await onConfirm({
        userId: targetUser.user_id,
        newPassword,
        sendEmailNotification,
      });
      setNewPassword("");
      setConfirmPassword("");
      setError("");
      onOpenChange(false);
    } catch (err: any) {
      setError(err?.message || "Failed to update password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setNewPassword("");
    setConfirmPassword("");
    setError("");
    setShowPassword(false);
    setShowConfirmPassword(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        onInteractOutside={(e) => e.preventDefault()}
        className="sm:max-w-md"
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl font-bold text-foreground">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400">
              <KeyRound className="h-5 w-5" />
            </div>
            Change User Password
          </DialogTitle>
          <DialogDescription className="text-main text-sm">
            Set a new password directly for this user account.
          </DialogDescription>
        </DialogHeader>

        {/* User Card Summary */}
        <div className="bg-muted/40 border border-border rounded-lg p-3 space-y-1 text-sm">
          <div className="flex items-center gap-2 font-medium text-foreground">
            <User className="h-4 w-4 text-main" />
            <span>{fullName}</span>
          </div>
          <div className="flex items-center gap-2 text-main text-xs">
            <Mail className="h-3.5 w-3.5" />
            <span>{userEmail}</span>
          </div>
        </div>

        {/* User Status Warning Banner */}
        {isBlocked && (
          <div className="flex items-start gap-2 text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 p-3 rounded-lg border border-amber-200 dark:border-amber-900">
            <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
            <span>{statusWarningMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 mt-1">
          {/* New Password */}
          <TextInput
            ref={passwordInputRef}
            id="admin-new-password"
            label="New Password"
            required
            type={showPassword ? "text" : "password"}
            placeholder="Enter new password"
            value={newPassword}
            onChange={(e) => {
              setNewPassword(e.target.value);
              setError("");
            }}
            disabled={loading || isBlocked}
            inputClassName="pr-20"
            labelRight={
              !isBlocked ? (
                <button
                  type="button"
                  onClick={handleGeneratePassword}
                  className="text-xs text-blue-600 hover:text-blue-700 dark:hover:text-blue-400 dark:text-blue-400 flex items-center gap-1 font-medium hover:underline"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Generate Password
                </button>
              ) : undefined
            }
            rightElement={
              <div className="max-xl:flex-wrap flex items-center gap-1">
                {newPassword && (
                  <button
                    type="button"
                    onClick={handleCopyPassword}
                    className="p-1 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                    title="Copy Password"
                  >
                    {copied ? <Check className="h-4 w-4 text-green-600 dark:text-green-400" /> : <Copy className="h-4 w-4" />}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="p-1 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            }
          />

          {/* Password requirements */}
          <div className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
            <p>Password must:</p>
            <ul className="list-disc list-inside pl-2 space-y-1">
              <li className={newPassword.length >= 8 ? "text-green-600 dark:text-green-400" : ""}>
                Be at least 8 characters long
              </li>
              <li className={/[a-z]/.test(newPassword) ? "text-green-600 dark:text-green-400" : ""}>
                Contain a lowercase letter
              </li>
              <li className={/[A-Z]/.test(newPassword) ? "text-green-600 dark:text-green-400" : ""}>
                Contain an uppercase letter
              </li>
              <li className={/\d/.test(newPassword) ? "text-green-600 dark:text-green-400" : ""}>
                Contain a number
              </li>
            </ul>
          </div>

          {/* Confirm Password */}
          <TextInput
            id="admin-confirm-password"
            label="Confirm Password"
            required
            type={showConfirmPassword ? "text" : "password"}
            placeholder="Re-enter new password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              setError("");
            }}
            disabled={loading || isBlocked}
            inputClassName="pr-10"
            labelRight={
              !isBlocked && newPassword ? (
                <button
                  type="button"
                  onClick={handlePasteToConfirm}
                  className="text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400 flex items-center gap-1 font-medium hover:underline"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Paste from New Password
                </button>
              ) : undefined
            }
            rightElement={
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="p-1 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                title={showConfirmPassword ? "Hide password" : "Show password"}
              >
                {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            }
          />

          {/* Email Notification Checkbox */}
          <div className="flex items-center space-x-2 pt-1">
            <Checkbox
              id="send-email-notification"
              checked={sendEmailNotification}
              onCheckedChange={(checked) => setSendEmailNotification(!!checked)}
              disabled={loading || isBlocked}
            />
            <Label
              htmlFor="send-email-notification"
              className="text-xs font-normal text-main cursor-pointer"
            >
              Send email notification to user with updated password details
            </Label>
          </div>

          {/* Error Message */}
          {error && (
            <div className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 p-2 rounded border border-red-200 dark:border-red-900">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <DialogFooter className="pt-2">
            <CancelActionButton
              type="button"
              variant="outline"
              className="gap-2 bg-background hover:bg-muted"
              onClick={handleClose}
              disabled={loading}
            >
              {null}
              Cancel
            </CancelActionButton>
            <Button
              type="submit"
              disabled={loading || isBlocked}
              className="bg-primary hover:bg-primary/90 text-primary-foreground disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <KeyRound className="mr-2 h-4 w-4" />
                  Update Password
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AdminChangePasswordDialog;
