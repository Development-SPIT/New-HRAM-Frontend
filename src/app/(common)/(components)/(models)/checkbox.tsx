"use client";

import * as React from "react";

import * as CheckboxPrimitive from "@radix-ui/react-checkbox";

import { CheckIcon, MinusIcon } from "lucide-react";

import { cn } from "../../utils/utils";

interface CheckboxProps extends React.ComponentProps<
  typeof CheckboxPrimitive.Root
> {
  indeterminate?: boolean;
}

const Checkbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  CheckboxProps
>(({ className, indeterminate, ...props }, ref) => {
  // Radix expresses the third state as checked="indeterminate". This component
  // only ever drew the minus icon from its OWN `indeterminate` prop, so a
  // caller doing the idiomatic thing (`checked={someTriState}`) got a TICK
  // rendered for an indeterminate box — which is exactly why the all-assets
  // header checkbox looked fully checked on a page with rows excluded.
  // Accept both spellings.
  const isIndeterminate = indeterminate === true || props.checked === "indeterminate";
  return (
    <CheckboxPrimitive.Root
      ref={ref}
      data-slot="checkbox"
     className={cn(
  "peer border border-border  bg-input-background dark:bg-input/30 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground dark:data-[state=checked]:bg-primary data-[state=checked]:border-primary focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive size-4 shrink-0 rounded-[4px] shadow-xs transition-shadow outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50",
  isIndeterminate && "bg-primary/50 border-primary text-primary-foreground",
  className
)}
      {...props}
      // Radix only renders <Indicator> for checked | indeterminate, so this
      // keeps the minus visible in the third state.
      data-indeterminate={isIndeterminate ? "true" : undefined}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="flex items-center justify-center text-current transition-none"
      >
        {isIndeterminate ? (
          <MinusIcon className="size-3.5" />
        ) : (
          <CheckIcon className="size-3.5" />
        )}
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
});

Checkbox.displayName = CheckboxPrimitive.Root.displayName;

export { Checkbox };

