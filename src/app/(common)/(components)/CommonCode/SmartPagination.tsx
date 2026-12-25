"use client";

import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import React from "react";
import { Button } from "../(models)/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../(models)/select";

/* =============================================================================
 * SmartPagination
 * -----------------------------------------------------------------------------
 * Unified list pagination UI:  «  ‹  1 2 3 … 10  ›  »   + rows-per-page.
 *
 * HOW IT MAPS TO THE BACKEND (important):
 *  - Prev / Next  -> fast KEYSET path. They send the opaque prevCursor/nextCursor.
 *  - First        -> keyset, no cursor (page 1).
 *  - Last         -> keyset, reverse-sort (cheap), handled server-side.
 *  - Numbered jump-> OFFSET path. Sends a page NUMBER. Deep offsets are slower,
 *                    so jumping is capped at `maxJumpPages` (buttons past that are
 *                    disabled; the user can still reach the end via « Last »).
 *
 * The parent owns data-fetching. This component only reports intent via the
 * callbacks and renders state from the server `meta`.
 * ===========================================================================*/

export interface SmartPaginationProps {
  /** 1-based current page. */
  currentPage: number;
  /** total rows (from server meta.total). May be null if unknown. */
  total: number | null;
  /** rows per page. */
  limit: number;

  /** server-driven capabilities. */
  hasNextPage: boolean;
  hasPrevPage: boolean;

  /** row range currently shown (server/derived). */
  rangeStart: number;
  rangeEnd: number;

  /** navigation intents. */
  onFirst: () => void;
  onPrev: () => void;
  onNext: () => void;
  onLast: () => void;
  /** numbered jump (offset path). page is 1-based. */
  onJump: (page: number) => void;
  onLimitChange: (newLimit: number) => void;

  /** Max page reachable via a numbered jump. Protects the DB from deep OFFSET.
   *  Beyond this, numbered buttons are hidden; use « Last ». Default 1000. */
  maxJumpPages?: number;

  rowsPerPageOptions?: number[];
  disabled?: boolean;
}

/** Build a windowed page list like: 1 … 4 5 [6] 7 8 … 20 */
function buildPageWindow(current: number, totalPages: number): (number | "…")[] {
  const span = 2; // pages on each side of current
  const pages: (number | "…")[] = [];
  const push = (p: number | "…") => pages.push(p);

  const from = Math.max(2, current - span);
  const to = Math.min(totalPages - 1, current + span);

  push(1);
  if (from > 2) push("…");
  for (let p = from; p <= to; p++) push(p);
  if (to < totalPages - 1) push("…");
  if (totalPages > 1) push(totalPages);

  return pages;
}

const SmartPagination: React.FC<SmartPaginationProps> = ({
  currentPage,
  total,
  limit,
  hasNextPage,
  hasPrevPage,
  rangeStart,
  rangeEnd,
  onFirst,
  onPrev,
  onNext,
  onLast,
  onJump,
  onLimitChange,
  maxJumpPages = 1000,
  rowsPerPageOptions = [10, 20, 50, 100],
  disabled = false,
}) => {
  // "No data" = the CURRENT page has no rows (rangeEnd derives from meta.count).
  // NOT the same as an unknown total: `total` is legitimately null when the count
  // is deferred for big datasets / after a search, yet rows ARE present and
  // keyset next/prev still work. Keying this off `total` hid real results.
  const noData = rangeEnd <= 0;

  // totalPages known only when we have a total count.
  const totalPages =
    total != null && limit > 0 ? Math.max(1, Math.ceil(total / limit)) : null;

  // Cap the numbered window so we never offer a jump deeper than maxJumpPages.
  const jumpablePages =
    totalPages != null ? Math.min(totalPages, maxJumpPages) : null;

  const pageWindow =
    jumpablePages != null ? buildPageWindow(currentPage, jumpablePages) : [];

  return (
<div className="flex text-foreground items-center rounded-lg justify-between px-6  flex-wrap gap-3 max-lg:justify-center max-lg:px-0">      {/* Left: showing X–Y of N */}
      <div className="text-sm text-main">
        {noData ? (
          "No entries to display"
        ) : (
          <>
            Showing {(rangeStart || 0).toLocaleString()} to {(rangeEnd || 0).toLocaleString()}
            {total != null ? <> of {(total || 0).toLocaleString()}</> : null} entries
          </>
        )}
      </div>

      {/* Right: controls */}
      <div className="flex items-center gap-6 max-xl:flex-wrap max-lg:justify-center max-lg:gap-3">
        {/* Rows per page */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-main">Rows per page:</span>
          <Select
            value={limit?.toString()}
            onValueChange={(val) => onLimitChange(Number(val))}
            disabled={disabled}
          >
            <SelectTrigger className="w-[74px] h-8 border border-border-input bg-background hover:border-border-input hover:bg-background">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {rowsPerPageOptions.map((opt) => (
                <SelectItem key={opt} value={opt.toString()}>
                  {opt}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Pager */}
        <div className="flex items-center gap-1 max-xl:flex-wrap max-lg:justify-center">
          {/* First */}
          <Button
            variant="outline"
            size="sm"
            onClick={onFirst}
            disabled={disabled || noData || currentPage <= 1 || !hasPrevPage}
            className="h-8 w-8 p-0"
            aria-label="First page"
          >
            <ChevronsLeft className="h-4 w-4" />
          </Button>

          {/* Prev (keyset) */}
          <Button
            variant="outline"
            size="sm"
            onClick={onPrev}
            disabled={disabled || noData || currentPage <= 1 || !hasPrevPage}
            className="h-8 w-8 p-0"
            aria-label="Previous page"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          {/* Numbered window (offset jump) — only when total is known */}
          {pageWindow.map((p, i) =>
            p === "…" ? (
              <span
                key={`gap-${i}`}
                className="px-1 text-sm text-main select-none"
              >
                …
              </span>
            ) : (
              <Button
                key={p}
                variant="outline"
                size="sm"
                onClick={() => p !== currentPage && onJump(p)}
                disabled={disabled || noData}
                className={
                  p === currentPage
                    ? "h-8 w-8 p-0 bg-primary text-primary-foreground border-primary hover:bg-primary/90 cursor-default"
                    : "h-8 w-8 p-0"
                }
              >
                {p}
              </Button>
            )
          )}

          {/* When total is unknown, just show the current page marker */}
          {totalPages == null && (
            <Button
              variant="outline"
              size="sm"
              disabled
              className="h-8 min-w-8 px-2 bg-primary text-primary-foreground border-primary cursor-default"
            >
              {currentPage}
            </Button>
          )}

          {/* Next (keyset) */}
          <Button
            variant="outline"
            size="sm"
            onClick={onNext}
            disabled={disabled || noData || (totalPages != null && currentPage >= totalPages) || !hasNextPage}
            className="h-8 w-8 p-0"
            aria-label="Next page"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>

          {/* Last */}
          <Button
            variant="outline"
            size="sm"
            onClick={onLast}
            disabled={disabled || noData || (totalPages != null && currentPage >= totalPages) || !hasNextPage}
            className="h-8 w-8 p-0"
            aria-label="Last page"
          >
            <ChevronsRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SmartPagination;
