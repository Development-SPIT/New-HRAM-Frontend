"use client";

import React, { useRef, useState } from "react";
import { Label } from "@/app/(common)/(components)/(models)/label";
import { Input } from "@/app/(common)/(components)/(models)/input";
import { Code, Link, List, ListOrdered, Quote, Star } from "lucide-react";

// These live in other files because Agent Discovery or the sidebar imports them there.
// Import them from this file.
export { default as SearchInput } from "./SearchInput";

/** Same input styling as the Users / Vendor forms. */
export const INPUT_CLS = "h-9 border border-border  focus:border-primary focus:ring-1 focus:ring-primary";
/** ShadCNSelect height matched to INPUT_CLS so a row of controls lines up. */
export const SELECT_CLS = "h-9";

interface FieldProps {
  label: React.ReactNode;
  required?: boolean;
  error?: string | null;
  hint?: React.ReactNode;
  className?: string;
  htmlFor?: string;
  children: React.ReactNode;
}

/** Red star shown after the label of a required field. */
export function RequiredMark() {
  return <span className="text-red-500">*</span>;
}

/** Validation message shown under a control. */
export function FieldError({ className, children }: { className?: string; children: React.ReactNode }) {
  return <p className={className ? `text-red-500 text-sm ${className}` : "text-red-500 text-sm"}>{children}</p>;
}

/** Label + control + error, spaced like the Users / Vendor forms (space-y-1). */
export function Field({ label, required, error, hint, className, htmlFor, children }: FieldProps) {
  return (
    <div className={className ? `space-y-1 ${className}` : "space-y-1"}>
      <Label htmlFor={htmlFor} className="text-sm font-medium">
        {required ? <>{label} <RequiredMark /></> : label}
      </Label>
      {children}
      {hint && !error && <p className="text-xs text-main">{hint}</p>}
      {error && <FieldError>{error}</FieldError>}
    </div>
  );
}

/** Read-only value, same markup as the Vendor / User view dialogs. */
export function ViewField({ label, value, className }: { label: string; value: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <p className="text-sm font-medium text-main">{label}</p>
      <div className="font-semibold break-words whitespace-normal max-w-full">{value === null || value === undefined || value === "" ? "-" : value}</div>
    </div>
  );
}

/** Section header used inside forms (Vendor / User add-edit). */
export function SectionHeader({ icon, title, action }: { icon?: React.ReactNode; className?: string; title: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2 pb-1 border-b border-border">
      <div className="flex items-center gap-2">
        {icon}
        <h3 className="font-medium text-main">{title}</h3>
      </div>
      {action}
    </div>
  );
}

export type Range = { from: string; to: string; setFrom: (v: string) => void; setTo: (v: string) => void };

/** Labelled Min / Max pair that accepts digits and one decimal point. */
export function RangeInputs({ label, range }: { label: string; range: Range }) {
  const handleNumericChange = (setValue: (value: string) => void) =>
    (event: React.ChangeEvent<HTMLInputElement>) => {
      // Use text inputs with numeric keyboard hints: number inputs still allow
      // exponent notation (including "e") in several browsers.
      const value = event.target.value.replace(/[^\d.]/g, "");
      const [integer, ...decimals] = value.split(".");
      setValue(decimals.length ? `${integer}.${decimals.join("")}` : integer);
    };

  return (
    <div className="space-y-1">
      <Label className="text-sub">{label}</Label>
      <div className="max-sm:grid-cols-1 grid grid-cols-2 gap-2">
        <Input type="text" inputMode="decimal" className="h-9 focus:border-primary focus:ring-1 focus:ring-primary" placeholder="Min" value={range.from} onChange={handleNumericChange(range.setFrom)} />
        <Input type="text" inputMode="decimal" className="h-9 focus:border-primary focus:ring-1 focus:ring-primary" placeholder="Max" value={range.to} onChange={handleNumericChange(range.setTo)} />
      </div>
    </div>
  );
}

/** Textarea with a small formatting toolbar (bold, italic, lists, code, link, quote). */
export function RichTextarea({
  sectionKey,
  value,
  placeholder,
  onChange,
}: {
  sectionKey: string;
  value: string;
  placeholder: string;
  onChange: (val: string) => void;
}) {
  const taRef = useRef<HTMLTextAreaElement>(null);

  const wrap = (prefix: string, suffix: string) => {
    const ta = taRef.current;
    if (!ta) return;
    const s = ta.selectionStart,
      e = ta.selectionEnd;
    const v = ta.value;
    const newVal = v.slice(0, s) + prefix + v.slice(s, e) + suffix + v.slice(e);
    onChange(newVal);
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(s + prefix.length, e + prefix.length);
    });
  };

  const insertLine = (prefix: string) => {
    const ta = taRef.current;
    if (!ta) return;
    const s = ta.selectionStart;
    const v = ta.value;
    const lineStart = v.lastIndexOf("\n", s - 1) + 1;
    const newVal = v.slice(0, lineStart) + prefix + v.slice(lineStart);
    onChange(newVal);
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(s + prefix.length, s + prefix.length);
    });
  };

  return (
    <div className="group relative">
      <div className="hidden group-focus-within:flex items-center gap-0.5 mb-1.5 px-2 py-1 bg-background border border-border rounded-lg w-full">
        <button type="button" onMouseDown={(e) => { e.preventDefault(); wrap("**", "**"); }} className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors" title="Bold">
          <span className="text-xs font-bold text-text-primary leading-none">B</span>
        </button>
        <button type="button" onMouseDown={(e) => { e.preventDefault(); wrap("*", "*"); }} className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors" title="Italic">
          <span className="text-xs italic text-text-primary leading-none">I</span>
        </button>
        <button type="button" onMouseDown={(e) => { e.preventDefault(); wrap("__", "__"); }} className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors" title="Underline">
          <span className="text-xs underline text-text-primary leading-none">U</span>
        </button>
        <div className="w-px h-4 bg-border mx-1" />
        <button type="button" onMouseDown={(e) => { e.preventDefault(); insertLine("• "); }} className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors" title="Bullet list">
          <List className="h-3.5 w-3.5 text-text-secondary" />
        </button>
        <button type="button" onMouseDown={(e) => { e.preventDefault(); insertLine("1. "); }} className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors" title="Numbered list">
          <ListOrdered className="h-3.5 w-3.5 text-text-secondary" />
        </button>
        <div className="w-px h-4 bg-border mx-1" />
        <button type="button" onMouseDown={(e) => { e.preventDefault(); wrap("`", "`"); }} className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors" title="Inline code">
          <Code className="h-3.5 w-3.5 text-text-secondary" />
        </button>
        <button type="button" onMouseDown={(e) => { e.preventDefault(); wrap("[", "](url)"); }} className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors" title="Link">
          <Link className="h-3.5 w-3.5 text-text-secondary" />
        </button>
        <div className="w-px h-4 bg-border mx-1" />
        <button type="button" onMouseDown={(e) => { e.preventDefault(); wrap("> ", ""); }} className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors" title="Quote">
          <Quote className="h-3.5 w-3.5 text-text-secondary" />
        </button>
        <span className="ml-auto text-[10px] text-text-secondary font-medium pr-1">{value.length} chars</span>
      </div>
      <textarea
        ref={taRef}
        key={sectionKey}
        rows={3}
        className="w-full border border-border rounded-lg px-3 py-2.5 text-sm text-text-primary placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 resize-y leading-relaxed"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

/** Five star rating. It keeps the chosen value itself. */
export function StarRating() {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);

  return (
    <div className="space-y-3">
      <div className="max-xl:flex-wrap flex items-center justify-center gap-2">
        {[1, 2, 3, 4, 5].map((starValue) => (
          <button
            key={starValue}
            type="button"
            onClick={() => setRating(starValue)}
            onMouseEnter={() => setHover(starValue)}
            onMouseLeave={() => setHover(0)}
            className="transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-2 rounded-sm"
          >
            <Star
              className={`h-10 w-10 transition-colors ${
                starValue <= (hover || rating)
                  ? "fill-yellow-400 text-yellow-400"
                  : "fill-none text-gray-300"
              }`}
            />
          </button>
        ))}
      </div>
      <div className="text-center text-sm text-text-secondary">
        {rating > 0
          ? `You selected ${rating} star${rating !== 1 ? "s" : ""}`
          : "Click on a star to rate"}
      </div>
    </div>
  );
}
