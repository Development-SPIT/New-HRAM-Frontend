"use client";

import * as React from "react";
import { cn } from "../utils/utils";
import { Button, type ButtonProps } from "./(models)/button";

const createActionButtonClassName =
  "h-9 px-4 gap-2 rounded-lg border border-brand-primary shadow-sm bg-brand-primary text-white hover:bg-brand-primary/90 focus-visible:ring-2 focus-visible:ring-brand-primary/40";

const CreateActionButton = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, ...props }, ref) => (
    <Button
      ref={ref}
      className={cn(className, createActionButtonClassName)}
      {...props}
    />
  ),
);

CreateActionButton.displayName = "CreateActionButton";

export { CreateActionButton };
