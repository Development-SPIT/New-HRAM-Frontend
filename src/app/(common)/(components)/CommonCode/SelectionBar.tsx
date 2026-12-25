"use client";

import { Button } from "@/app/(common)/(components)/(models)/button";
import { cn } from "@/app/(common)/utils/utils";

/**
 * Selection bar shown above a ReusableTable while rows are selected.
 * Presentation only: the selection state and both actions come from the
 * list's own `useServerSideSelection` (`sel.selectAllMatching()`, `sel.clear()`).
 * Gap to the table: 24px on pages, 16px inside a dialog.
 */
export interface SelectionBarProps {
  /** `sel.mode` */
  mode: "none" | "page" | "all";
  /** `sel.count` */
  count: number;
  /** Server total for the current filters */
  total: number;
  /** Rows rendered on the current page */
  pageRowCount: number;
  /** `sel.excludedSet.size` */
  excludedCount?: number;
  /** Plural noun used in the message, e.g. "vendors" */
  noun?: string;
  /** Optional list-specific wording for page mode. */
  pageSelectionText?: string;
  onSelectAll: () => void;
  onClear: () => void;
  /** Inside a dialog: 16px gap instead of 24px */
  inDialog?: boolean;
  className?: string;
}
const selectAllClass =
  "h-auto p-0 font-semibold text-primary hover:opacity-80";

const clearClass =
  "h-auto p-0 font-semibold text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300";
export function SelectionBar({
  mode,
  count,
  total,
  excludedCount = 0,
  noun = "items",
  pageSelectionText,
  onSelectAll,
  onClear,
  inDialog = false,
  className,
}: SelectionBarProps) {
  if (mode === "none") return null;

  const selectedCount = mode === "all" ? Math.max(0, total - excludedCount) : count;

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-wrap items-center justify-center gap-3 rounded-lg border border-blue-100 bg-blue-50 px-4 py-2 text-sm text-blue-900  dark:bg-gray-800 dark:text-gray-200 [&+*]:!mt-0",
        inDialog ? "mb-4" : "mb-6",
        className,
      )}
    >
      
     <Button
  variant="link"
  className={selectAllClass}
  disabled={total <= selectedCount}
  onClick={onSelectAll}
>
  Select all {total.toLocaleString()} matching {noun}
</Button>
<span>
        {mode === "all" ? (
          excludedCount > 0
            ? `${selectedCount.toLocaleString()} of ${total.toLocaleString()} ${noun} selected.`
            : <>All <strong>{selectedCount.toLocaleString()}</strong> {noun} selected.</>
        ) : (
          pageSelectionText ?? <><strong>{count.toLocaleString()}</strong> {noun} selected on this page.</>
        )}
      </span>
<Button
  variant="link"
  className={clearClass}
  onClick={onClear}
>
  Clear selection
</Button>
    </div>
  );
}

export default SelectionBar;
