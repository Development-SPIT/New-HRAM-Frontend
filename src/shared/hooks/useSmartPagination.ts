import { useCallback, useMemo, useRef, useState } from "react";

/* =============================================================================
 * useSmartPagination
 * -----------------------------------------------------------------------------
 * Drives SmartPagination. It NEVER inspects a cursor — cursors are opaque
 * strings returned by the backend. The hook just stores them and echoes them.
 *
 * You give it one `load` function. The hook calls it with a request descriptor
 * and expects the server `meta` back. Everything else (page number, row range,
 * button enabled-state) is derived here.
 * ===========================================================================*/

export interface ServerMeta {
  total: number | null;
  totalPages: number | null;
  currentPage: number;
  limit: number;
  count: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  startCursor: string | null;
  endCursor: string | null;
  nextCursor: string | null;
  prevCursor: string | null;
}

/** Descriptor passed to your loader. Exactly one navigation mode is set. */
export interface LoadArgs {
  /** opaque cursor for keyset next/prev; null/omitted = first page. */
  cursor?: string | null;
  direction?: "next" | "prev";
  /** numbered jump (offset path), 1-based. */
  page?: number;
  /** cheap "last page" via server-side reverse-sort keyset. */
  jumpToLast?: boolean;
  /** rows per page. */
  limit: number;
  /** Aborted when a newer request supersedes this one. */
  signal?: AbortSignal;
  /**
   * Total the client already knows for the CURRENT filter set. Sent on
   * next/prev/jump/last so the backend can SKIP the expensive COUNT(*).
   * Omitted on first/reload/limit-change (filters may have changed → recount).
   */
  knownTotal?: number | null;
}

/**
 * E4: the loader returns BOTH the rows and the meta, and the hook applies them
 * together behind its sequence guard. Previously the loader wrote rows straight
 * into component state before returning, so only `meta` was protected — a
 * superseded request could still clobber the visible table.
 */
export type LoadResult = { meta: ServerMeta; list?: any[] };
export type Loader = (args: LoadArgs) => Promise<ServerMeta | LoadResult>;

const EMPTY_META: ServerMeta = {
  total: null,
  totalPages: null,
  currentPage: 1,
  limit: 10,
  count: 0,
  hasNextPage: false,
  hasPrevPage: false,
  startCursor: null,
  endCursor: null,
  nextCursor: null,
  prevCursor: null,
};

export function useSmartPagination(
  load: Loader,
  initialLimit = 10,
  onData?: (list: any[]) => void,
) {
  const [limit, setLimit] = useState(initialLimit);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState<ServerMeta>({ ...EMPTY_META, limit: initialLimit });
  const [loading, setLoading] = useState(false);

  // Monotonic request id. Newer requests SUPERSEDE older ones: a stale
  // in-flight request never blocks or overwrites a newer one (this is what
  // makes "clear filter" correct even if a page also triggers a reload).
  const seqRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);

  const run = useCallback(
    async (args: LoadArgs, nextPage: number) => {
      const seq = ++seqRef.current;
      // Cancel the in-flight request this one supersedes.
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setLoading(true);
      try {
        const res = await load({ ...args, signal: controller.signal });
        // A newer request started while we were awaiting — discard this result.
        if (seq !== seqRef.current) return;
        const m: ServerMeta = (res as LoadResult)?.meta ?? (res as ServerMeta);
        const list = (res as LoadResult)?.list;
        // Rows and meta land together, or not at all.
        if (list && onData) onData(list);
        setMeta(m);
        // Trust the server's page number when it sends one (offset/last),
        // otherwise use the optimistic page we computed for keyset moves.
        setPage(m.currentPage && args.page == null && !args.jumpToLast ? nextPage : m.currentPage || nextPage);
      } finally {
        // Only the latest request clears the loading flag.
        if (seq === seqRef.current) setLoading(false);
      }
    },
    [load, onData]
  );

  const reload = useCallback(
    () => run({ limit }, 1),
    [run, limit]
  );

  const onFirst = useCallback(() => run({ limit }, 1), [run, limit]);

  const onNext = useCallback(() => {
    if (!meta.hasNextPage || !meta.nextCursor) return;
    run({ cursor: meta.nextCursor, direction: "next", limit, knownTotal: meta.total }, page + 1);
  }, [run, meta.hasNextPage, meta.nextCursor, meta.total, page, limit]);

  const onPrev = useCallback(() => {
    if (!meta.hasPrevPage || !meta.prevCursor) return;
    run({ cursor: meta.prevCursor, direction: "prev", limit, knownTotal: meta.total }, Math.max(1, page - 1));
  }, [run, meta.hasPrevPage, meta.prevCursor, meta.total, page, limit]);

  const onLast = useCallback(() => {
    // When the page count is known, Last is a numbered jump to that page, so it
    // shows only the remaining rows (total - (totalPages-1) x limit) and stays
    // aligned with the other pages. The server's jumpToLast returns a full page
    // of the last `limit` rows instead, which overlaps the page before it.
    if (meta.totalPages != null && meta.totalPages > 1) {
      run({ page: meta.totalPages, limit, knownTotal: meta.total }, meta.totalPages);
      return;
    }
    run({ jumpToLast: true, limit, knownTotal: meta.total }, meta.totalPages ?? page);
  }, [run, meta.totalPages, meta.total, page, limit]);

  const onJump = useCallback(
    (target: number) => run({ page: target, limit, knownTotal: meta.total }, target),
    [run, meta.total, limit]
  );

  const onLimitChange = useCallback(
    (n: number) => {
      setLimit(n);
      run({ limit: n }, 1);
    },
    [run]
  );

  // Row range shown, derived from page/limit/total.
  const { rangeStart, rangeEnd } = useMemo(() => {
    if (!meta.count) return { rangeStart: 0, rangeEnd: 0 };
    const start = (page - 1) * limit + 1;
    const end = meta.total == null
      ? start + meta.count - 1
      : Math.min(start + meta.count - 1, meta.total);
    return { rangeStart: start, rangeEnd: end };
  }, [page, limit, meta.count, meta.total]);

  return {
    // state
    limit,
    page,
    meta,
    loading,
    rangeStart,
    rangeEnd,
    // actions
    reload,
    onFirst,
    onPrev,
    onNext,
    onLast,
    onJump,
    onLimitChange,
    // low-level setters if a page needs them
    setLimit,
    setPage,
  };
}
