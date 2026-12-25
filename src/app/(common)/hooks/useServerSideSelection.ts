import { useCallback, useEffect, useMemo, useState } from "react";

/* =============================================================================
 * useServerSideSelection — E1
 * -----------------------------------------------------------------------------
 * One owner for "what is selected" on a server-paginated list.
 *
 * The bug this replaces: /all-assets kept FIVE overlapping pieces of selection
 * state and grew `selectedListItem` page-by-page as you paginated, so under
 * select-all the count read 10, then 20, then 30 — and every action received
 * that accumulator instead of the real filtered set.
 *
 * The model here is the only one that is correct for server-side data:
 *
 *   mode 'none' -> nothing selected
 *   mode 'page' -> an explicit INCLUDE list (ids the user ticked)
 *   mode 'all'  -> "everything matching the current filters" minus an EXCLUDE
 *                  list (ids the user unticked). No ids are accumulated.
 *
 * Two properties matter most:
 *   1. `count` is DERIVED. It can never drift from the selection.
 *   2. Selection is scoped to a filter identity and resets itself when that
 *      identity changes. A "select all" made under filter A can therefore never
 *      be executed against filter B — the bug that let
 *      "select all scrapped -> clear filter -> Mark for Scrap" hit everything.
 * ===========================================================================*/

export type SelectionMode = "none" | "page" | "all";

export interface SelectionPayload {
  isSelectAll: boolean;
  ids?: (string | number)[];
  filters?: unknown;
  excludeIds?: (string | number)[];
  /** Drift guard — the server rejects if its resolved count disagrees. */
  expectedCount: number;
}

/** Stable, order-insensitive hash of the filter DTO. */
function stableHash(value: unknown): string {
  const norm = (v: any): any => {
    if (Array.isArray(v)) return v.map(norm);
    if (v && typeof v === "object") {
      return Object.keys(v)
        .sort()
        .reduce((acc: any, k) => {
          if (v[k] !== undefined) acc[k] = norm(v[k]);
          return acc;
        }, {});
    }
    return v;
  };
  try {
    return JSON.stringify(norm(value));
  } catch {
    return String(value);
  }
}

export function useServerSideSelection<T, K extends string | number>({
  rows,
  rowKey,
  total,
  listDto,
  isRowSelectable,
}: {
  /** Rows currently rendered (one page). */
  rows: T[];
  /**
   * Optional: rows for which this returns false can never be selected (no
   * checkbox, skipped by select-page/select-all, always sent as excludeIds).
   */
  isRowSelectable?: (row: T) => boolean;
  rowKey: (row: T) => K;
  /** Server total for the CURRENT filter set. */
  total: number | null | undefined;
  /** The DTO describing the current filter set. Identity drives auto-reset. */
  listDto: unknown;
}) {
  const [mode, setMode] = useState<SelectionMode>("none");
  const [included, setIncluded] = useState<Set<K>>(new Set());
  const [excluded, setExcluded] = useState<Set<K>>(new Set());

  // Keys of non-selectable rows seen so far for this filter set. Accumulated
  // across pages so select-all count / payload stay correct after paging.
  const [locked, setLocked] = useState<Set<K>>(new Set());
  useEffect(() => {
    if (!isRowSelectable) return;
    const pageLocked = rows.filter((r) => !isRowSelectable(r)).map(rowKey);
    if (pageLocked.length === 0) return;
    setLocked((prev) => {
      if (pageLocked.every((k) => prev.has(k))) return prev;
      const next = new Set(prev);
      pageLocked.forEach((k) => next.add(k));
      return next;
    });
  }, [rows, rowKey, isRowSelectable]);

  const clear = useCallback(() => {
    setMode("none");
    setIncluded(new Set());
    setExcluded(new Set());
  }, []);

  // ⚠️ The load-bearing line. Selection belongs to one filter set; when the
  // filter identity changes the selection is meaningless and must not survive.
  // Sorting re-orders the same result set, it does not change it, so the sort
  // keys are left out of the identity (NA-3610: sorting cleared the selection).
  // Only the hash ignores them; toPayload() still sends listDto unchanged.
  const dtoKey = useMemo(() => {
    if (listDto && typeof listDto === "object" && !Array.isArray(listDto)) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { sort, sortField, sortDirection, sortOrder, ...identity } = listDto as Record<string, unknown>;
      return stableHash(identity);
    }
    return stableHash(listDto);
  }, [listDto]);
  useEffect(() => {
    console.log("DEBUG: useServerSideSelection useEffect clear() called! dtoKey =", dtoKey);
    clear();
    setLocked(new Set());
  }, [dtoKey, clear]);

  const serverTotal = total ?? 0;

  const count = useMemo(
    () =>
      mode === "all"
        ? Math.max(
            0,
            serverTotal -
              excluded.size -
              Array.from(locked).filter((k) => !excluded.has(k)).length,
          )
        : included.size,
    [mode, serverTotal, excluded, locked, included.size],
  );

  const isRowSelected = useCallback(
    (key: K) =>
      locked.has(key)
        ? false
        : mode === "all"
          ? !excluded.has(key)
          : included.has(key),
    [mode, excluded, included, locked],
  );

  const toggleRow = useCallback(
    (key: K, checked: boolean) => {
      if (locked.has(key)) return;
      if (mode === "all") {
        // Under select-all we record DEDUCTIONS, never additions.
        setExcluded((prev) => {
          const next = new Set(prev);
          checked ? next.delete(key) : next.add(key);
          return next;
        });
        return;
      }
      setIncluded((prev) => {
        const next = new Set(prev);
        checked ? next.add(key) : next.delete(key);
        setMode(next.size ? "page" : "none");
        return next;
      });
    },
    [mode, locked],
  );

  /** Header checkbox: tick/untick every row on the visible page. */
  const selectPage = useCallback(
    (checked: boolean) => {
      const keys = rows.map(rowKey).filter((k) => !locked.has(k));
      if (mode === "all") {
        setExcluded((prev) => {
          const next = new Set(prev);
          keys.forEach((k) => (checked ? next.delete(k) : next.add(k)));
          return next;
        });
        return;
      }
      setIncluded((prev) => {
        const next = new Set(prev);
        keys.forEach((k) => (checked ? next.add(k) : next.delete(k)));
        setMode(next.size ? "page" : "none");
        return next;
      });
    },
    [rows, rowKey, mode, locked],
  );

  /** "Select all N matching" — the banner action. */
  const selectAllMatching = useCallback(() => {
    setMode("all");
    setIncluded(new Set());
    setExcluded(new Set());
  }, []);

  const pageKeys = useMemo(
    () => rows.map(rowKey).filter((k) => !locked.has(k)),
    [rows, rowKey, locked],
  );
  const pageAllSelected =
    pageKeys.length > 0 && pageKeys.every((k) => isRowSelected(k));
  const pageSomeSelected = pageKeys.some((k) => isRowSelected(k));

  /**
   * Tri-state for the header checkbox, over the WHOLE selection.
   *
   * The header used to be page-scoped (tick = the 10 visible rows) with a
   * banner offering "select all N" as a second step. Users read the header tick
   * as "select everything", so that is now what it does — see toggleAllMatching.
   *
   *   all + no exclusions      -> checked
   *   all + some excluded      -> indeterminate   (this is the case that used
   *                               to render as a TICK, because the Checkbox
   *                               component ignored checked="indeterminate")
   *   explicit include list    -> indeterminate, unless it happens to cover
   *                               every matching row
   *   nothing                  -> unchecked
   */
  const headerState: boolean | "indeterminate" =
    mode === "all"
      ? excluded.size === 0
        ? true
        : "indeterminate"
      : included.size === 0
        ? false
        : serverTotal > 0 && included.size >= serverTotal
          ? true
          : "indeterminate";

  /** Page-scoped tri-state, kept for callers that still want per-page semantics. */
  const pageHeaderState: boolean | "indeterminate" = pageAllSelected
    ? true
    : pageSomeSelected
      ? "indeterminate"
      : false;

  /**
   * Header checkbox action: select EVERY row matching the current filters, or
   * clear. Never accumulates ids — 'all' is a mode, not a list.
   */
  const toggleAllMatching = useCallback(
    (checked: boolean) => {
      if (checked) {
        setMode("all");
        setIncluded(new Set());
        setExcluded(new Set());
      } else {
        setMode("none");
        setIncluded(new Set());
        setExcluded(new Set());
      }
    },
    [],
  );

  /**
   * The ONLY way to describe this selection to an API. Because every caller
   * goes through here, no endpoint can silently forget the select-all flag —
   * which is how Export ended up shipping the page accumulator.
   */
  const toPayload = useCallback(
    (): SelectionPayload =>
      mode === "all"
        ? {
            isSelectAll: true,
            filters: listDto,
            excludeIds: Array.from(new Set([...excluded, ...locked])),
            expectedCount: count,
          }
        : {
            isSelectAll: false,
            ids: Array.from(included),
            expectedCount: count,
          },
    [mode, listDto, excluded, locked, included, count],
  );

  return {
    mode,
    count,
    isRowSelected,
    headerState,
    toggleRow,
    selectPage,
    pageHeaderState,
    toggleAllMatching,
    selectAllMatching,
    clear,
    toPayload,
    /** Escape hatches for incremental migration (E2). */
    includedSet: included,
    excludedSet: excluded,
    isSelectAll: mode === "all",
  };
}

export default useServerSideSelection;
