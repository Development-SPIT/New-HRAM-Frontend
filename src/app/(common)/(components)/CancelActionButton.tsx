"use client";

import * as React from "react";
import { X } from "lucide-react";
import { Button, type ButtonProps } from "./(models)/button";
import { AlertDialogCancel } from "./(models)/alert-dialog";
import { cn } from "../utils/utils";

type CancelActionButtonProps = ButtonProps & { dialogCancel?: boolean };

const cancelActionButtonClassName =
  "h-9 px-4 gap-2 rounded-lg border border-border  bg-background text-foreground hover:bg-muted focus-visible:ring-2 focus-visible:ring-brand-primary/40";

const CancelActionButton = React.forwardRef<HTMLButtonElement, CancelActionButtonProps>(
  ({ className, dialogCancel = false, variant, size, asChild, children, ...props }, ref) => {
    const content = <><X className="h-4 w-4 shrink-0" aria-hidden="true" />{children}</>;
    const finalClassName = cn(className, cancelActionButtonClassName);
    if (dialogCancel) return <AlertDialogCancel ref={ref} asChild={asChild} className={finalClassName} {...props}>{content}</AlertDialogCancel>;
    return <Button ref={ref} variant={variant} size={size} asChild={asChild} className={finalClassName} {...props}>{content}</Button>;
  }
);

CancelActionButton.displayName = "CancelActionButton";

export { CancelActionButton };
