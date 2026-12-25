"use client";

import React from "react";
import { BroomIcon } from "@/app/(common)/(components)/CommonCode/broomIcon";
import { Button } from "@/app/(common)/(components)/(models)/button";
import { cn } from "@/app/(common)/utils/utils";

// These live in other files because Agent Discovery or the sidebar imports them there.
// Import them from this file.
export { CreateActionButton } from "@/app/(common)/(components)/CreateActionButton";
export { CancelActionButton } from "@/app/(common)/(components)/CancelActionButton";

/** Red outline button with the broom icon. Children replace the default "Clear Filters" text. */
export function ClearFiltersButton({
  className,
  children = "Clear Filters",
  ...props
}: Omit<React.ComponentProps<typeof Button>, "variant">) {
  return (
    <Button
      variant="outline"
      className={cn(
        "h-10 border flex items-center gap-2 bg-destructive/5 text-destructive border-destructive/30 hover:bg-destructive/10 hover:text-destructive",
        className,
      )}
      {...props}
    >
      <BroomIcon className="w-4 h-4" />
      {children}
    </Button>
  );
}
