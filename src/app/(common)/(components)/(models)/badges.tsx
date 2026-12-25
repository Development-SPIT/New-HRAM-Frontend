import React from "react";
import { Badge } from "@/app/(common)/(components)/(models)/badge";
import { cn } from "@/app/(common)/utils/utils";

/** Coloured outline badge. `color` sets both the text and the border. */
export function OutlineBadge({ color, children, title }: { color: string; children: React.ReactNode; title?: string }) {
  return (
    <Badge variant="outline" style={{ color, borderColor: color }} title={title}>
      {children}
    </Badge>
  );
}

interface ActiveStatusBadgeProps {
  /** Any truthy value (true, 1) shows "Active". */
  isActive: unknown;
  /** Set to false where the badge should not change colour on hover. */
  hover?: boolean;
  className?: string;
}

/** Green "Active" / red "Inactive" badge used by the list pages and view dialogs. */
export function ActiveStatusBadge({ isActive, hover = true, className }: ActiveStatusBadgeProps) {
  return (
    <Badge
      variant={isActive ? "default" : "secondary"}
      className={cn(
        isActive
          ? "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300"
          : "bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300",
        hover &&
          (isActive
            ? "hover:bg-green-200 dark:hover:bg-green-900/60"
            : "hover:bg-red-200 dark:hover:bg-red-900/60"),
        className,
      )}
    >
      {isActive ? "Active" : "Inactive"}
    </Badge>
  );
}
