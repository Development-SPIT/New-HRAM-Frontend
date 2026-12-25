/**
 * E5: strip presentation state from an action payload.
 *
 * `visible_columns`, `sort` and `pagination` describe how the list is RENDERED.
 * They must never influence which rows an action mutates — and they were being
 * sent to every action endpoint, which is why changing a column selection
 * invalidated a selection (see B2's dep array). Use this for anything that
 * WRITES; use the full DTO only for reading the list.
 */
export const toActionScopeDto = (dto: any) => {
  if (!dto) return dto;
  const { visible_columns, sort, pagination, cursor, direction, page, jumpToLast, isLastPageMode, known_total, ...scope } = dto;
  return scope; // filters + search + date_between only
};

export const buildListViewDto = ({
  dynamicFilters,
  searchQuery,
  sortField,
  sortDirection,
  currentPage,
  pageLimit,
  cursor,
  direction,
  page,
  jumpToLast,
  knownTotal,
  visibleColumnsMap, // optional: columns to show
  isLastPageMode,

}: {
  dynamicFilters: Record<string, any>;
  searchQuery: string;
  sortField?: string;
  sortDirection?: 'asc' | 'desc';
  currentPage?: number;
  pageLimit?: number;
  // NEW unified contract: cursor is an OPAQUE STRING (legacy object still accepted)
  cursor?: string | { id: number; sortValue?: any; sortColumn?: string } | null;
  direction?: 'next' | 'prev';
  page?: number;         // numbered jump (offset path)
  jumpToLast?: boolean;  // cheap last page
  knownTotal?: number | null;
  visibleColumnsMap?: Record<string, boolean>;
  isLastPageMode?: boolean;
}) => {
  // -------------------------------
  // 🔍 Filters
  // -------------------------------
  const filters = Object.entries(dynamicFilters || {})
    .filter(([key, val]) =>
      Array.isArray(val) &&
      val.length > 0 &&
      key !== 'purchase_date_from' &&   // ✅ exclude date fields, handled separately
      key !== 'purchase_date_to'
    )
    .map(([column, values]) => ({
      column,
      values: values.map(String),
    }));


  // -------------------------------
  // ↕️ Sorting
  // -------------------------------
  const sort = sortField
    ? [
      {
        column: sortField,
        order: sortDirection?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC',
      },
    ]
    : [];


  // -------------------------------
  // 📄 Pagination
  // -------------------------------
  const pagination = {
    page: currentPage ?? 1,
    limit: pageLimit,

  };

  // -------------------------------
  // 📅 Date Between
  // -------------------------------
 const date_between =
  dynamicFilters?.purchase_date_from || dynamicFilters?.purchase_date_to
    ? {
      column: 'purchase_date',
      start: dynamicFilters?.purchase_date_from || undefined,
      end: dynamicFilters?.purchase_date_to || undefined,
    }
    : undefined;

  // -------------------------------
  // 🔢 Return ListViewDto
  // -------------------------------
  return {
    pagination,
    cursor: cursor ?? undefined,
    // NEW unified keyset contract (read by the backend shared core)
    direction,
    page,
    jumpToLast,
    search: searchQuery?.trim()
      ? [
        {
          columns: [], // empty = search in default columns
          values: [searchQuery.trim()],
        },
      ]
      : [],
    filters,
    sort,
    visible_columns: visibleColumnsMap,
    date_between,
    known_total: knownTotal ?? null,
    isLastPageMode,
  };
};
