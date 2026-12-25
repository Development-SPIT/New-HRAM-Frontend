"use client";

import React, { ReactNode } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/app/(common)/(components)/(models)/tooltip";
import { cn } from "@/app/(common)/utils/utils";
import { Info } from "lucide-react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";

export interface AppTooltipProps {
  children: React.ReactNode;
  content: React.ReactNode;
  side?: "top" | "right" | "bottom" | "left";
  className?: string;
}

/**
 * Reusable Tooltip component using the exact pattern from user-profile/page.tsx
 */
export function AppTooltip({
  children,
  content,
  side = "top",
  className,
}: AppTooltipProps) {
  if (!content) return <>{children}</>;

  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent
        side={side}
        className={cn("max-w-[400px] break-words", className)}
      >
        {content}
      </TooltipContent>
    </Tooltip>
  );
}

/** Small (i) icon — the help text shows on hover. */
export function InfoTip({ text, className }: { text: React.ReactNode; className?: string }) {
  return (
    <AppTooltip content={<div className="max-w-[320px] text-xs leading-relaxed">{text}</div>}>
      <button type="button" className={`inline-flex items-center text-main hover:text-primary align-middle ${className || ""}`} aria-label="More information">
        <Info className="h-4 w-4" />
      </button>
    </AppTooltip>
  );
}

function PrimaryTooltipContent({
  className,
  sideOffset = 0,
  children,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Content>) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        sideOffset={sideOffset}
        className={cn(
          "bg-primary text-primary-foreground animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 w-fit rounded-md px-3 py-1.5 text-xs text-balance",
          className,
        )}
        {...props}
      >
        {children}
        <TooltipPrimitive.Arrow className="bg-primary fill-primary z-50 size-2.5 translate-y-[calc(-50%_-_2px)] rotate-45 rounded-[2px]" />
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  );
}

interface FileUploadTooltipProps {
  children: ReactNode;
  /** Set to false where only images are accepted, e.g. a profile photo. */
  showPdfLimit?: boolean;
  /** Replaces the default attachment limits. */
  lines?: string[];
}

const PDF_LINE = "PDF files: Maximum size 5 MB";
const IMAGE_LINES = [
  "JPG, PNG images: Maximum size 2 MB",
  "Maximum resolution: 1080 × 1080",
];

export const ICON_UPLOAD_HINT = ["PNG, JPG or SVG only", "Maximum size 2 MB"];

export function FileUploadTooltip({ children, showPdfLimit = true, lines }: FileUploadTooltipProps) {
  const shownLines = lines ?? (showPdfLimit ? [PDF_LINE, ...IMAGE_LINES] : IMAGE_LINES);

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          {children}
        </TooltipTrigger>

        <PrimaryTooltipContent className="p-2 max-w-[260px] text-[11px] text-white leading-snug">
          {shownLines.map((line) => (
            <div key={line}>{line}</div>
          ))}
        </PrimaryTooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
