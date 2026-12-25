"use client";

import React, { ReactNode } from "react";
import { AlertCircle, AlertTriangle, Ban, Info, Loader2, Trash2, XCircle } from "lucide-react";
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
import { cn } from "@/app/(common)/utils/utils";
import { Button } from "@/app/(common)/(components)/(models)/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/app/(common)/(components)/(models)/dialog";

export interface ConfirmActionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  loading?: boolean;
  icon?: ReactNode;
  title: ReactNode;
  titleClassName?: string;
  description: ReactNode;
  descriptionClassName?: string;
  confirmLabel: string;
  loadingLabel?: string;
  /** Colours of the confirm button. */
  confirmClassName?: string;
}

/**
 * Confirm / cancel dialog for a single action, with a loading state on the
 * confirm button. Feature modules wrap it to supply their own wording.
 * For deleting or deactivating records use ConfirmDeleteDialog and
 * ConfirmDeactivateDialog instead.
 */
export function ConfirmActionDialog({
  open,
  onOpenChange,
  onConfirm,
  loading,
  icon,
  title,
  titleClassName,
  description,
  descriptionClassName,
  confirmLabel,
  loadingLabel = "Processing...",
  confirmClassName = "bg-primary hover:bg-primary/90",
}: ConfirmActionDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent onEscapeKeyDown={(e) => e.preventDefault()}>
        <AlertDialogHeader>
          <AlertDialogTitle
            className={cn("flex items-center gap-2", titleClassName)}
          >
            {icon}
            {title}
          </AlertDialogTitle>

          <AlertDialogDescription className={descriptionClassName}>
            {description}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <CancelActionButton dialogCancel disabled={loading}>
            Cancel
          </CancelActionButton>

          <AlertDialogAction
            onClick={onConfirm}
            disabled={loading}
            className={cn(confirmClassName, "disabled:opacity-50")}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                {loadingLabel}
              </>
            ) : (
              confirmLabel
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export interface ConfirmDeleteDialogProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  itemName: string;
  selectedCount: number;
  selectedItem?: any;
  itemLabel?: string;
  warningLines?: string[];
  confirmLabel?: string;
  loading?: boolean;
  onConfirm: () => void;
  /** Override the wording and icon for other destructive actions, e.g. Unlink. */
  title?: string;
  actionVerb?: string;
  icon?: React.ElementType;
}

const DELETE_WARNING_LINES = [
  "This action is permanent",
  "All records using these will need to be reassigned",
];

const formatItemLabel = (name: string, count: number) => {
  if (count === 1) return name;
  if (name.endsWith("y") && !/[aeiou]y$/i.test(name)) {
    return `${name.slice(0, -1)}ies`;
  }
  if (/(s|x|z|ch|sh)$/i.test(name)) {
    return `${name}es`;
  }
  return `${name}s`;
};

/**
 * Centralized delete confirmation dialog shared across list pages.
 * Preserves compatibility with single-item and bulk-selection delete flows.
 */
export const ConfirmDeleteDialog: React.FC<ConfirmDeleteDialogProps> = ({
  open,
  setOpen,
  itemName,
  selectedCount,
  selectedItem,
  itemLabel,
  warningLines = DELETE_WARNING_LINES,
  confirmLabel,
  loading = false,
  onConfirm,
  title,
  actionVerb = "delete",
  icon: ActionIcon = Trash2,
}) => {
  const isSingle = selectedCount === 1;
  const pluralName = formatItemLabel(itemName, selectedCount);
  const resolvedLabel =
    selectedItem && itemLabel
      ? selectedItem?.[itemLabel]
      : selectedItem?.name;

  const buttonText =
    confirmLabel ??
    (loading
      ? "Deleting..."
      : isSingle
        ? `Delete ${itemName}`
        : `Delete ${selectedCount} ${pluralName}`);

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent className="max-w-md bg-background border shadow-2xl rounded-xl p-6">
        <AlertDialogHeader>
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100 dark:bg-red-950/50 text-red-600 dark:text-red-400">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div className="space-y-1.5 text-left">
              <AlertDialogTitle className="text-lg font-semibold text-foreground">
                {title ?? `Delete ${selectedCount} ${pluralName}?`}
              </AlertDialogTitle>
              <AlertDialogDescription className="text-sm text-muted-foreground">
                {isSingle && resolvedLabel ? (
                  <>
                    Are you sure you want to {actionVerb}{" "}
                    <span className="font-semibold text-foreground">
                      {resolvedLabel}
                    </span>
                    ?
                  </>
                ) : (
                  <>
                    Are you sure you want to {actionVerb}{" "}
                    <span className="font-semibold text-foreground">
                      {selectedCount} {pluralName}
                    </span>
                    ?
                  </>
                )}
              </AlertDialogDescription>
            </div>
          </div>
        </AlertDialogHeader>

        {warningLines.length > 0 && (
          <div className="mt-2 rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/30 p-3 text-xs text-red-700 dark:text-red-300">
            <ul className="list-disc pl-4 space-y-1">
              {warningLines.map((line, idx) => (
                <li key={idx}>{line}</li>
              ))}
            </ul>
          </div>
        )}

        <AlertDialogFooter className="mt-4 gap-2 sm:gap-2">
          <CancelActionButton dialogCancel disabled={loading}>
            Cancel
          </CancelActionButton>
          <AlertDialogAction
            onClick={onConfirm}
            disabled={loading}
            className="bg-red-600 text-white hover:bg-red-700 focus:ring-red-600 inline-flex items-center gap-1.5"
          >
            <ActionIcon className="h-4 w-4" />
            {buttonText}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export function DeleteModal({
  open,
  onOpenChange,
  onConfirm,
  title = "Delete Confirmation",
  description = "Are you sure you want to delete this item? This action cannot be undone.",
  successDescription = "The item was deleted successfully.",
  loading = false,
  success = false,   
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onConfirm: () => void;
  title?: string;
  description?: string;
  /** Shown in place of the description once `success` is true. */
  successDescription?: string;
  loading?: boolean;
  success?: boolean;
}) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent 
            onInteractOutside={(event) => event.preventDefault()}
className="max-w-sm">
            <DialogHeader>
              <DialogTitle>{success ? "Deleted!" : title}</DialogTitle>
              <DialogDescription>
                {success ? successDescription : description}
              </DialogDescription>
            </DialogHeader>
    
            <DialogFooter className="max-xl:flex-wrap flex justify-end gap-2">
              {!success ? (
                <>
                  <CancelActionButton
                    variant="outline"
                    className="gap-2 bg-background hover:bg-muted"
                    onClick={() => onOpenChange(false)}
                    disabled={loading}
                  >
                    {null}
                    Cancel
                  </CancelActionButton>
                  <Button
                    variant="destructive"
                    onClick={onConfirm}
                    disabled={loading}
                  >
                    {loading ? "Deleting..." : "Delete"}
                  </Button>
                </>
              ) : (
                <Button variant="outline" className="gap-2 bg-background hover:bg-muted" onClick={() => onOpenChange(false)}>Close</Button>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      );
}

export type DeactivateDialogState = "confirm" | "alreadyInactive" | "blocked";

export interface ConfirmDeactivateDialogProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  itemName: string;
  selectedCount: number;
  selectedItem?: any;
  itemLabel?: string;
  warningLines?: string[];
  confirmLabel?: string;
  loading?: boolean;
  onConfirm: () => void;
  /**
   * Dialog state. Defaults to "confirm", which keeps the original behaviour.
   * - "alreadyInactive": record is already deactivated. Confirm is hidden.
   * - "blocked": an existing rule prevents deactivation. Confirm is hidden.
   */
  state?: DeactivateDialogState;
  /** Status or restriction summary shown in the info/restriction box. */
  statusMessage?: string;
  /** Actual restriction reasons returned by the existing validation. */
  restrictionReasons?: string[];
  /** Label for the close button in non-confirm states. */
  closeLabel?: string;
  /** Why the record cannot be deactivated, used in "This … cannot be deactivated because …". */
  blockedReason?: string;
  /** Replaces the whole blocked sentence, e.g. for bulk selections. */
  blockedDescription?: React.ReactNode;
}

const DEACTIVATE_WARNING_LINES = [
  "Inactive records cannot be used in new records",
  "Existing historical records will remain intact",
];

/**
 * Centralized deactivate dialog shared across list pages.
 * Preserves compatibility with single-item and bulk-selection deactivate flows.
 * Supports three states on the same layout: confirm, alreadyInactive, blocked.
 */
export const ConfirmDeactivateDialog: React.FC<
  ConfirmDeactivateDialogProps
> = ({
  open,
  setOpen,
  itemName,
  selectedCount,
  selectedItem,
  itemLabel,
  warningLines = DEACTIVATE_WARNING_LINES,
  confirmLabel,
  loading = false,
  onConfirm,
  state = "confirm",
  statusMessage,
  restrictionReasons = [],
  closeLabel = "Close",
  blockedReason = "it is currently in use",
  blockedDescription,
}) => {
  const isSingle = selectedCount === 1;
  const pluralName = formatItemLabel(itemName, selectedCount);
  const resolvedLabel =
    selectedItem && itemLabel
      ? selectedItem?.[itemLabel]
      : selectedItem?.name;

  const buttonText =
    confirmLabel ??
    (loading
      ? "Deactivating..."
      : isSingle
        ? `Deactivate ${itemName}`
        : `Deactivate ${selectedCount} ${pluralName}`);

  const recordText = isSingle && resolvedLabel
    ? resolvedLabel
    : `${selectedCount} ${pluralName}`;

  const isConfirm = state === "confirm";
  const isBlocked = state === "blocked";

  const entityLabel = itemName.toLowerCase();

  const title = isBlocked
    ? "Cannot Deactivate"
    : state === "alreadyInactive"
      ? "Already Deactivated"
      : "Confirm Deactivation";

  const iconWrap = isBlocked
    ? "bg-red-100 dark:bg-red-950/50 text-red-600 dark:text-red-400"
    : state === "alreadyInactive"
      ? "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
      : "bg-amber-100 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400";

  const Icon = isBlocked ? XCircle : state === "alreadyInactive" ? Info : AlertTriangle;

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent className="max-w-md max-h-[90vh] overflow-y-auto bg-background border shadow-2xl rounded-xl p-6">
        <AlertDialogHeader>
          <div className="flex items-start gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${iconWrap}`}
            >
              <Icon className="h-5 w-5" />
            </div>
            <div className="space-y-1.5 text-left">
              <AlertDialogTitle className="text-lg font-semibold text-foreground">
                {title}
              </AlertDialogTitle>
              <AlertDialogDescription className="text-sm text-muted-foreground">
                {state === "alreadyInactive" && (
                  <>
                    This{" "}
                    <span className="font-semibold text-foreground">
                      {recordText}
                    </span>{" "}
                    is already deactivated. There is no need to submit another
                    deactivation request.
                  </>
                )}
                {isBlocked &&
                  (blockedDescription ?? (
                    <>
                      This {entityLabel} cannot be deactivated because{" "}
                      {blockedReason}.
                    </>
                  ))}
                {isConfirm &&
                  (isSingle && resolvedLabel ? (
                    <>
                      Are you sure you want to deactivate{" "}
                      <span className="font-semibold text-foreground">
                        {resolvedLabel}
                      </span>
                      ?
                    </>
                  ) : (
                    <>
                      Are you sure you want to deactivate{" "}
                      <span className="font-semibold text-foreground">
                        {selectedCount} {pluralName}
                      </span>
                      ?
                    </>
                  ))}
              </AlertDialogDescription>
            </div>
          </div>
        </AlertDialogHeader>

        {isConfirm && warningLines.length > 0 && (
          <div className="mt-2 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-3 text-xs text-amber-800 dark:text-amber-300">
            <ul className="list-disc pl-4 space-y-1">
              {warningLines.map((line, idx) => (
                <li key={idx}>{line}</li>
              ))}
            </ul>
          </div>
        )}

        {state === "alreadyInactive" && statusMessage && (
          <div className="mt-2 rounded-lg border border-border bg-slate-50 dark:bg-slate-900/40 p-3 text-xs text-slate-700 dark:text-slate-300 break-words">
            {statusMessage}
          </div>
        )}

        {isBlocked && (
          <div className="mt-2 rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/30 p-3 text-xs text-red-800 dark:text-red-300 max-h-48 overflow-y-auto break-words">
            <p className="mb-1 font-semibold text-foreground">{recordText}</p>
            {statusMessage && <p className="mb-2">{statusMessage}</p>}
            {restrictionReasons.length > 0 && (
              <ul className="list-disc pl-4 space-y-1">
                {restrictionReasons.map((reason, idx) => (
                  <li key={idx}>{reason}</li>
                ))}
              </ul>
            )}
            <p className="mt-2 font-medium">
              Resolve the existing association before attempting to deactivate{" "}
              {isSingle ? "this record" : "these records"}.
            </p>
          </div>
        )}

        <AlertDialogFooter className="mt-4 gap-2 sm:gap-2">
          {isConfirm ? (
            <>
              <CancelActionButton dialogCancel disabled={loading}>
                Cancel
              </CancelActionButton>
              <AlertDialogAction
                onClick={onConfirm}
                disabled={loading}
                className="bg-amber-600 text-white hover:bg-amber-700 focus:ring-amber-600 inline-flex items-center gap-1.5"
              >
                <Ban className="h-4 w-4" />
                {buttonText}
              </AlertDialogAction>
            </>
          ) : (
            <CancelActionButton dialogCancel>{closeLabel}</CancelActionButton>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export interface BlockedItemEntry {
  id: number | string;
  name?: string;
  message?: string;
}

export interface ActionBlockedDialogProps {
  open: boolean;
  setOpen?: (open: boolean) => void;
  onClose?: () => void;
  itemName?: string;
  title?: string;
  description?: React.ReactNode;
  instructions?: string[];
  failedItems?: BlockedItemEntry[];
  setSelectedItemData?: (data: any) => void;
  actionType?: "delete" | null;
  confirmText?: string;
}

/**
 * Centralized modal shown when a delete action is blocked. Deactivation uses ConfirmDeactivateDialog.
 * (e.g., dependencies exist). Supports both `instructions` lists and
 * `failedItems` error breakdowns.
 */
export const ActionBlockedDialog: React.FC<ActionBlockedDialogProps> = ({
  open,
  setOpen,
  onClose,
  itemName = "Record",
  title,
  description,
  instructions = [],
  failedItems = [],
  setSelectedItemData,
  actionType = "delete",
  confirmText = "OK",
}) => {
  const resolvedTitle = title ?? `Cannot Delete ${itemName}`;
  const resolvedDescription =
    description ??
    `This ${itemName.toLowerCase()} cannot be deleted because it is currently in use.`;

  const handleClose = () => {
    setOpen?.(false);
    onClose?.();
    setSelectedItemData?.(null);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          handleClose();
        } else {
          setOpen?.(true);
        }
      }}
    >
      <DialogContent className="max-w-md bg-background border shadow-2xl rounded-xl p-6">
        <DialogHeader>
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100 dark:bg-red-950/50 text-red-600 dark:text-red-400">
              <AlertCircle className="h-5 w-5" />
            </div>
            <div className="space-y-1.5 text-left">
              <DialogTitle className="text-lg font-semibold text-foreground">
                {resolvedTitle}
              </DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground">
                {resolvedDescription}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {instructions.length > 0 && (
          <div className="mt-2 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-3 text-xs text-amber-900 dark:text-amber-300">
            <ul className="list-disc pl-4 space-y-1">
              {instructions.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        {failedItems.length > 0 && (
          <div className="mt-2 max-h-48 overflow-y-auto rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/30 p-3 text-xs text-red-800 dark:text-red-300 space-y-1.5">
            {failedItems.map((item) => (
              <div key={item.id} className="flex flex-col">
                <span className="font-semibold">
                  {item.name ?? `#${item.id}`}
                </span>
                {item.message && (
                  <span className="text-red-700 dark:text-red-400">{item.message}</span>
                )}
              </div>
            ))}
          </div>
        )}

        <DialogFooter className="mt-4">
          <Button
            type="button"
            onClick={handleClose}
            className="bg-primary text-white hover:bg-primary/90"
          >
            {confirmText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

interface ErrorAlertDialogProps {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  message: React.ReactNode;
}

/** One-button error message. Escape does not close it. */
export const ErrorAlertDialog = ({ open, onClose, title, message }: ErrorAlertDialogProps) => {
  return (
    <>
      <AlertDialog open={open} onOpenChange={onClose}>
        <AlertDialogContent
          onEscapeKeyDown={(e) => e.preventDefault()}
          className="max-w-md"
        >
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-xl text-red-700 dark:text-red-400">
              <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
              {title}
            </AlertDialogTitle>

            <AlertDialogDescription className="text-base leading-relaxed mt-2">
              {message}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogAction
              onClick={onClose}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Okay
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
