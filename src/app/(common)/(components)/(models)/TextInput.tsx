"use client";

import * as React from "react";
import { Input } from "@/app/(common)/(components)/(models)/input";
import { Label } from "@/app/(common)/(components)/(models)/label";
import { cn } from "@/app/(common)/utils/utils";
import { AppTooltip } from "@/app/(common)/(components)/(models)/tooltips";
import { Info } from "lucide-react";

export type InputPresetType =
  | "name"
  | "company"
  | "email"
  | "text"
  | "password"
  | "number"
  | "custom";

export interface TextInputProps
  extends Omit<React.ComponentProps<typeof Input>, "id"> {
  /** Unique ID for input and label association (Required) */
  id: string;

  /** Label text or React element */
  label?: React.ReactNode;

  /** Optional action/element rendered on the right side of the label header */
  labelRight?: React.ReactNode;

  /** Shows red asterisk (*) when true */
  required?: boolean;

  /** Error message string to trigger error styles & error display */
  error?: string;

  /** Optional icon/element displayed next to the label (e.g. Tooltip) */
  labelExtra?: React.ReactNode;

  /** Tooltip text or content rendered via AppTooltip next to the label (Info icon) */
  tooltip?: React.ReactNode;

  /** Tooltip text or content rendered via AppTooltip when hovering directly over the input field */
  inputTooltip?: React.ReactNode;

  /** Preconfigured input type presets for common character restrictions & patterns */
  inputPreset?: InputPresetType;

  /** Custom regex pattern for live character restriction / input filtering */
  restrictPattern?: RegExp;

  /** When true (or when allowNumbers={false}), strips out all numbers (0-9) live as user types */
  strictText?: boolean;

  /** Controls whether numbers (0-9) are allowed. Set to false for strict text fields. Default: true */
  allowNumbers?: boolean;

  /** Optional icon/element displayed inside the left side of input */
  leftElement?: React.ReactNode;

  /** Optional icon/element displayed inside the right side of input (e.g. eye toggle, copy button) */
  rightElement?: React.ReactNode;

  /** Optional custom error icon node (e.g. SVG icon for email error) */
  errorIcon?: React.ReactNode;

  /** Wrapper container class override */
  containerClassName?: string;

  /** Label element class override */
  labelClassName?: string;

  /** Input element class override */
  inputClassName?: string;

  /** Error text container class override */
  errorClassName?: string;
}

// Preset definitions for default patterns and titles
const PRESET_CONFIGS: Record<
  string,
  { pattern?: string; title?: string; type?: string }
> = {
  name: {
    pattern: "^[A-Za-z\\s\\-']*[A-Za-z][A-Za-z\\s\\-']*$",
    title:
      "Must contain at least one letter and can only contain letters, spaces, hyphens, and apostrophes.",
    type: "text",
  },
  company: {
    type: "text",
    pattern: "^[A-Za-z0-9\\s&.,'()/-]*[A-Za-z][A-Za-z0-9\\s&.,'()/-]*$",
    title:
      "Company name must contain at least one letter and cannot consist only of digits, symbols, or spaces.",
  },
  email: {
    pattern: "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$",
    title: "Please enter a valid email address.",
    type: "email",
  },
  password: {
    type: "password",
  },
};

export const TextInput = React.forwardRef<HTMLInputElement, TextInputProps>(
  (
    {
      id,
      label,
      labelRight,
      labelClassName,
      required = false,
      error,
      labelExtra,
      tooltip,
      inputTooltip,
      inputPreset,
      restrictPattern,
      strictText,
      allowNumbers,
      leftElement,
      rightElement,
      errorIcon,
      containerClassName,
      inputClassName,
      errorClassName,
      type,
      pattern,
      title,
      className,
      onChange,
      disabled,
      ...props
    },
    ref
  ) => {
    const presetConfig = inputPreset ? PRESET_CONFIGS[inputPreset] : undefined;

    const computedType = type || presetConfig?.type || "text";
    const computedPattern = pattern || presetConfig?.pattern;
    const computedTitle = title || presetConfig?.title;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      let val = e.target.value;

      // Prevent leading spaces and space-only input
      if (val.startsWith(" ")) {
        val = val.trimStart();
        e.target.value = val;
      }

      // Check if strict text mode is enabled (explicitly or via 'name' preset)
      const isStrictText =
        strictText || allowNumbers === false || (allowNumbers !== true && inputPreset === "name");

      if (isStrictText) {
        val = val.replace(/[0-9]/g, "");
        e.target.value = val;
      }

      // If custom restriction pattern is provided, block typing if value doesn't match restriction
      if (restrictPattern && val !== "") {
        if (!restrictPattern.test(val)) {
          return;
        }
      }

      if (onChange) {
        onChange(e);
      }
    };

    return (
      <div className={cn("space-y-1", containerClassName)}>
        {/* Label and optional accessories */}
        {(label || labelRight) && (
          <div className="max-xl:flex-wrap max-xl:gap-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {label && (
                <Label htmlFor={id} className={cn("text-sm font-semibold text-gray-900 dark:text-gray-100", labelClassName)}>
                {label}
                {required && <span className="text-red-500 ml-0.5">*</span>}
              </Label>

              )}
              {tooltip && (
                <AppTooltip content={tooltip}>
                  <button
                    type="button"
                    tabIndex={-1}
                    className="inline-flex items-center justify-center w-4 h-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-400 transition-colors"
                  >
                    <Info className="h-3 w-3" />
                  </button>
                </AppTooltip>
              )}
              {labelExtra}
            </div>
            {labelRight && <div>{labelRight}</div>}
          </div>
        )}

        {/* Base Input Container */}
        <div className="relative">
          {leftElement && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center text-gray-500 dark:text-gray-400 z-10 pointer-events-none">
              {leftElement}
            </div>
          )}

          {inputTooltip ? (
            <AppTooltip content={inputTooltip}>
              <Input
                ref={ref}
                id={id}
                type={computedType}
                pattern={computedPattern}
                title={computedTitle}
                disabled={disabled}
                required={required}
                onChange={handleChange}
                aria-invalid={!!error}
                aria-describedby={error ? `${id}-error` : undefined}
                className={cn(
                  "h-9 !bg-white dark:!bg-card !text-gray-900 dark:!text-gray-100 border !border-gray-300 dark:!border-gray-600 focus:border-primary focus:ring-1 focus:ring-primary",
                  leftElement && "pl-9",
                  rightElement && "pr-10",
                  error && "!border-red-500 focus:!border-red-500 focus:!ring-red-500",
                  inputClassName,
                  className
                )}
                {...props}
              />
            </AppTooltip>
          ) : (
            <Input
              ref={ref}
              id={id}
              type={computedType}
              pattern={computedPattern}
              title={computedTitle}
              disabled={disabled}
              required={required}
              onChange={handleChange}
              aria-invalid={!!error}
              aria-describedby={error ? `${id}-error` : undefined}
              className={cn(
                "h-9 !bg-white dark:!bg-card !text-gray-900 dark:!text-gray-100 border !border-gray-300 dark:!border-gray-600 focus:border-primary focus:ring-1 focus:ring-primary",
                leftElement && "pl-9",
                rightElement && "pr-10",
                error && "!border-red-500 focus:!border-red-500 focus:!ring-red-500",
                inputClassName,
                className
              )}
              {...props}
            />
          )}

          {rightElement && (
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 z-10">
              {rightElement}
            </div>
          )}
        </div>

        {/* Validation / Error Message */}
        {error && (
          <div
            id={`${id}-error`}
            role="alert"
            className={cn("flex items-center mt-1 text-red-600 dark:text-red-400 text-sm", errorClassName)}
          >
            {errorIcon && <span className="mr-1 flex-shrink-0">{errorIcon}</span>}
            <span>{error}</span>
          </div>
        )}
      </div>
    );
  }
);

TextInput.displayName = "TextInput";
