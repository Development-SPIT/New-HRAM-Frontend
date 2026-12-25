import { CancelActionButton } from "@/app/(common)/(components)/(models)/buttons";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/app/(common)/(components)/(models)/alert-dialog";
import { Info, Key } from "lucide-react";

interface ResetPasswordDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedUsersForReset: any[];
  onConfirm: () => void;
}

export const ResetPasswordDialog = ({
  open,
  onOpenChange,
  selectedUsersForReset,
  onConfirm,
}: ResetPasswordDialogProps) => {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent onEscapeKeyDown={(e) => e.preventDefault()}>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <Key className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            {selectedUsersForReset.length === 1
              ? "Confirm Password Reset"
              : "Confirm Bulk Password Reset"}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {selectedUsersForReset.length === 1 ? (
              <>
                Are you sure you want to reset the password for{" "}
                <span className="font-bold text-blue-500">
                  {selectedUsersForReset[0].first_name}{" "}
                  {selectedUsersForReset[0].last_name}
                  {selectedUsersForReset[0].users_business_email
                    ? ` (${selectedUsersForReset[0].users_business_email})`
                    : ""}
                </span>
                ? They will{" "}
                {selectedUsersForReset[0].users_business_email
                  ? "receive a reset password email."
                  : "be reset, but no email will be sent (no email on file)."}
              </>
            ) : (
              <>
                Are you sure you want to reset the password for{" "}
                <span className="font-bold text-blue-500">
                  {selectedUsersForReset.length}
                </span>{" "}
                users? Each will{" "}
                {selectedUsersForReset.some((u) => u.users_business_email)
                  ? "receive an email if they have one on file."
                  : "have their password reset, but users without an email will not get a notification."}
              </>
            )}
            <div className="mt-2 flex items-start gap-2 text-sm text-blue-700 dark:text-blue-400">
              <Info className="h-4 w-4 mt-0.5" />
              <span>
                Password reset link will expire within <strong>48 hours</strong>.
              </span>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>

        {selectedUsersForReset.length > 1 && (
          <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg max-h-[250px] overflow-y-auto">
            <ul className="space-y-2 text-sm text-blue-900 dark:text-blue-300">
              {selectedUsersForReset.map((user, index) => (
                <li
                  key={user.user_id}
                  className={`pb-1 ${
                    index !== selectedUsersForReset.length - 1 ? "border-b" : ""
                  }`}
                >
                  {user.first_name} {user.last_name}{" "}
                  {user.users_business_email
                    ? `(${user.users_business_email})`
                    : "(No email)"}
                </li>
              ))}
            </ul>
          </div>
        )}

        <AlertDialogFooter>
          <CancelActionButton dialogCancel
            className="!bg-background hover:!bg-muted !border-border !text-foreground gap-2 flex items-center"
            onClick={() => onOpenChange(false)}
          >
            {null}
            Cancel
          </CancelActionButton>
          <AlertDialogAction
            onClick={onConfirm}
            className="bg-primary hover:bg-primary/90"
          >
            <Key className="h-4 w-4 mr-2" />
            Reset Password
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default ResetPasswordDialog;
