"use client"

import { Button } from "@/app/(common)/(components)/(models)/button";
import { Checkbox } from "@/app/(common)/(components)/(models)/checkbox";
import Loader from "@/app/(common)/(components)/(models)/Loader";
import { useEffect, useMemo, useRef, useState, useLayoutEffect } from "react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/app/(common)/(components)/(models)/table";
import { ArrowUpDown, GripIcon, GripVertical, Search, SortAsc, SortDesc } from "lucide-react";
import { useTableSessionStorage } from "./hooks/useTableSessionStorage";
import { cn } from "../utils/utils";



export interface DataTableColumn<T> {
  key: string;
  label: string;
  /** Render the cell content for this column for a given row */
  renderCell: (row: T) => React.ReactNode;
  /** Set false to disable click-to-sort for this column (default: true) */
  sortable?: boolean;
  className?: string;
  align?: "left" | "center" | "right";
  locked?: boolean;
}

export interface DataTableProps<T> {
  data: T[];
  columns?: DataTableColumn<T>[];
  /** Unique key extractor for a row, used for selection + React key */
  rowKey: (row: T) => string | number;

  // ---- column layout (controlled by parent) ----
  columnOrder: string[];
  onColumnOrderChange: (order: string[]) => void;
  visibleColumns: Record<string, boolean>;
  columnWidths: Record<string, number>;
  onColumnWidthsChange: (widths: Record<string, number>) => void;
  onColumnWidthChange?: () => void;
  minColumnWidth?: number; // default 80
  defaultColumnWidth?: number; // default 180

  // ---- sorting (controlled by parent) ----
  sortField?: string;
  sortDirection?: "asc" | "desc";
  onSortChange?: (field: string, direction: "asc" | "desc") => void;

  // ---- row selection (controlled by parent) ----
  selectable?: boolean; // default true
  selectedRowKeys: Set<string | number>;
  onSelectedRowKeysChange?: (keys: Set<string | number>) => void;
  onSelectAllChange?: (checked: boolean) => void;
  onRowToggle?: (key: string | number, checked: boolean) => void;
  headerState?: boolean | "indeterminate";
  /** Rows for which this returns false get no checkbox. Default: all selectable. */
  isRowSelectable?: (row: T) => boolean;

  // ---- actions column ----
  renderActions?: (row: T) => React.ReactNode;
  actionsHeaderLabel?: string; // default "Actions"

  // ---- misc ----
  getRowClassName?: (row: T) => string;
  loading?: boolean;
  /** Keep the header mounted and show the loader / empty state inside the table body only. */
  loaderInBody?: boolean;
  containerClassName?: string;
  emptyStateTitle?: string;
  /** @deprecated Empty states show the title only (uniform across lists); kept so callers compile. */
  emptyStateDescription?: string;
  /** @deprecated No add/create buttons in empty states; ignored. */
  emptyStateActions?: React.ReactNode;
  maxHeight?: string;

  // ======================
  // Session Storage
  // ======================
  storageKey?: string;
}


export function ReusableTable<T>({
  data,
  columns,
  rowKey,
  columnOrder,
  onColumnOrderChange,
  visibleColumns,
  columnWidths,
  onColumnWidthsChange,
  onColumnWidthChange,
  minColumnWidth = 80,
  defaultColumnWidth = 180,
  sortField,
  sortDirection = "asc",
  onSortChange,
  selectable = true,
  selectedRowKeys,
  onSelectedRowKeysChange,
  onSelectAllChange,
  onRowToggle,
  headerState,
  isRowSelectable,
  renderActions,
  actionsHeaderLabel = "Actions",
  getRowClassName,
  loading = false,
  loaderInBody = false,
  containerClassName = "",
  emptyStateTitle = "No records found",
  maxHeight = "60vh",
  storageKey
}: DataTableProps<T>) {

  const CHECKBOX_COL_WIDTH = 50;
  const ACTIONS_COL_WIDTH = 70;

  const draggedColumnKey = useRef<string | null>(null);
  const headerScrollRef = useRef<HTMLDivElement>(null);

  // Keep the refresh loader on screen for at least 300 ms, so a fast response after a
  // sort or page change does not show as a one-frame blink (NA-3527).
  const [showRefreshLoader, setShowRefreshLoader] = useState(false);
  useEffect(() => {
    if (loading) {
      setShowRefreshLoader(true);
      return;
    }
    const t = setTimeout(() => setShowRefreshLoader(false), 300);
    return () => clearTimeout(t);
  }, [loading]);
  const bodyScrollRef = useRef<HTMLDivElement>(null);
  // The header sits outside the scrolling body, so inset it by the body's
  // scrollbar width or its cells drift out of line with the ones below.
  const [scrollbarWidth, setScrollbarWidth] = useState(0);
  useLayoutEffect(() => {
    const body = bodyScrollRef.current;
    if (body) setScrollbarWidth(body.offsetWidth - body.clientWidth);
  });

  const handleBodyScroll = () => {
    if (headerScrollRef.current && bodyScrollRef.current) {
      headerScrollRef.current.scrollLeft = bodyScrollRef.current.scrollLeft;
    }
  };

  const dragOverColumnKey = useRef<string | null>(null);

  const columnMap = useMemo(() => {
    const map: Record<string, DataTableColumn<T>> = {};
    columns?.forEach((c) => (map[c.key] = c));
    return map;
  }, [columns]);

  const orderedVisibleKeys = useMemo(() => {
  const visible = columnOrder.filter((key) => visibleColumns[key] && columnMap[key]);
  return [
    ...visible.filter((k) => columnMap[k]?.locked),
    ...visible.filter((k) => !columnMap[k]?.locked),
  ];
}, [columnOrder, visibleColumns, columnMap]);

  const tableWidth = useMemo(() => {
    let width = selectable ? CHECKBOX_COL_WIDTH : 0;
    orderedVisibleKeys.forEach((key) => {
      width += columnWidths[key] || defaultColumnWidth;
    });
    if (renderActions) width += ACTIONS_COL_WIDTH;
    return width;
  }, [orderedVisibleKeys, columnWidths, selectable, renderActions, defaultColumnWidth]);

  const { clear } = useTableSessionStorage({
    storageKey,
    columnOrder,
    visibleColumns,
    columnWidths,
  });

  const allSelected = selectable
    ? headerState !== undefined
      ? (headerState as any)
      : (() => {
        const rows = isRowSelectable ? data.filter(isRowSelectable) : data;
        return rows?.length > 0 && rows.every((row) => selectedRowKeys?.has(rowKey(row)));
      })()
    : false;

  const toggleSelectAll = (checked: boolean) => {
    if (onSelectAllChange) {
      onSelectAllChange(checked);
      return;
    }
    if (checked) {
      onSelectedRowKeysChange(
        new Set((isRowSelectable ? data.filter(isRowSelectable) : data).map(rowKey)),
      );
    } else {
      onSelectedRowKeysChange(new Set());
    }
  };

  const toggleRow = (key: string | number, checked: boolean) => {
    if (onRowToggle) {
      onRowToggle(key, checked);
      return;
    }
    const updated = new Set(selectedRowKeys);
    if (checked) updated.add(key);
    else updated.delete(key);
    onSelectedRowKeysChange(updated);
  };

  const handleResizeStart = (key: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const startX = e.pageX;
    const startWidth = columnWidths[key] || defaultColumnWidth;

    if (onColumnWidthChange) {
      onColumnWidthChange();
    }

    const table = (e.currentTarget as HTMLElement).closest("table");
    table?.classList.add("resizing");

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.pageX - startX;
      const newWidth = Math.max(minColumnWidth, startWidth + deltaX);
      onColumnWidthsChange({ ...columnWidths, [key]: newWidth });
    };

    const handleMouseUp = () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      table?.classList.remove("resizing");
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  const handleDragStart = (key: string) => {
    draggedColumnKey.current = key;
  };

  const handleDrop = (targetKey: string) => {
    const source = draggedColumnKey.current;
    if (source && targetKey && source !== targetKey) {
      const next = [...columnOrder];
      const sourceIndex = next.indexOf(source);
      const targetIndex = next.indexOf(targetKey);
      if (sourceIndex !== -1 && targetIndex !== -1) {
        next.splice(sourceIndex, 1);
        next.splice(targetIndex, 0, source);
      }
      onColumnOrderChange(next);
    }
    draggedColumnKey.current = null;
  };

  // The sort the list opened with is its default. The header shows the active
  // sort icon only after the user clicks a column, so the default order is not
  // highlighted on entry. The request and onSortChange are unchanged.
  const initialSort = useRef({ field: sortField, dir: sortDirection });
  const [userSorted, setUserSorted] = useState(false);
  const sortChangeFromClick = useRef(false);

  useEffect(() => {
    if (sortChangeFromClick.current) {
      sortChangeFromClick.current = false;
      return;
    }
    // A sort change that did not come from a header click and lands back on the
    // initial sort (Clear Filters) removes the highlight again.
    if (sortField === initialSort.current.field && sortDirection === initialSort.current.dir) {
      setUserSorted(false);
    }
  }, [sortField, sortDirection]);

  const handleSortClick = (key: string) => {
    if (!onSortChange) return;
    const nextDirection = sortField === key ? (sortDirection === "asc" ? "desc" : "asc") : "asc";
    sortChangeFromClick.current = !(sortField === key && nextDirection === sortDirection);
    setUserSorted(true);
    onSortChange(key, nextDirection);
  };

  const bodyLoading = loaderInBody && (loading || showRefreshLoader);

  if (!loaderInBody && loading && data.length === 0) {
    return (
      <div className="rounded-md border border-border">
        <div className="flex items-center justify-center h-[60vh]">
          <Loader />
        </div>
      </div>
    );
  }

  if (!loaderInBody && data.length === 0) {
    return (
      <div className="rounded-md border border-border">
        <div className={`flex flex-col items-center justify-center h-[20vh]`}>
          <Search className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold text-main">
            {emptyStateTitle}
          </h3>
        </div>
      </div>
    );
  }

  // ======================
  // Keep the header outside the vertical scroll area and sync horizontal
  // scrolling from the body so it stays solid and aligned with the columns.
  // ======================
  return (
    <div className={`relative overflow-hidden rounded-md border border-border table-scroll-container ${containerClassName}`}>
      {!loaderInBody && showRefreshLoader && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-background/60 transition-all duration-200">
          <Loader />
        </div>
      )}

      <div ref={headerScrollRef} style={{ overflowX: "hidden", overflowY: "hidden", borderRight: `${scrollbarWidth}px solid var(--muted)` }}>
        <table className="text-sm" style={{ tableLayout: "fixed", width: tableWidth, minWidth: "100%" }}>
          <colgroup>
            {selectable && <col style={{ width: CHECKBOX_COL_WIDTH }} />}
            {orderedVisibleKeys.map((key) => (
              <col key={key} style={{ width: columnWidths[key] || defaultColumnWidth }} />
            ))}
            {renderActions && <col style={{ width: ACTIONS_COL_WIDTH }} />}
          </colgroup>
          <TableHeader className="bg-muted">
            <TableRow className="bg-muted hover:bg-muted/70 border-b border-border">
              {selectable && (
                <TableHead
                  style={{
                    width: CHECKBOX_COL_WIDTH,
                    minWidth: CHECKBOX_COL_WIDTH,
                    maxWidth: CHECKBOX_COL_WIDTH,
                    padding: 0,
                  }}
                  className="relative px-0 py-3 bg-muted hover:bg-muted/70 transition-colors select-none border-r-0"
                >
                  <div className="flex items-center justify-center w-full h-full">
                    <Checkbox
                      checked={allSelected}
                      onCheckedChange={(checked) => toggleSelectAll(!!checked)}
                    />
                  </div>
                </TableHead>
              )}

              {orderedVisibleKeys.map((key) => {
                const col = columnMap[key];
                const width = columnWidths[key] || defaultColumnWidth;
                const sortable = col.sortable !== false;
                return (
                  <TableHead
                    key={key}
                    className={`relative py-3 bg-muted hover:bg-muted/70 transition-colors select-none group ${col.align === "center" ? "text-center px-0" : col.align === "right" ? "text-right px-0" : "text-left pl-4 pr-0"} ${col.className || ""}`}
                    style={{ width, minWidth: width, maxWidth: width }}
                   draggable={!col.locked}
onDragStart={(e) => {
  if (col.locked) { e.preventDefault(); return; }
  draggedColumnKey.current = key;
  e.dataTransfer.effectAllowed = "move";
}}
onDragOver={(e) => {
  if (col.locked) return; // not a drop target
  if (draggedColumnKey.current && draggedColumnKey.current !== key) {
    e.preventDefault();
  }
}}
                   
                    onDragEnter={() => {
                      if (draggedColumnKey.current && draggedColumnKey.current !== key) {
                        dragOverColumnKey.current = key;
                      }
                    }}
                    onDrop={(e) => {
e.preventDefault();
  if (col.locked) { draggedColumnKey.current = null; return; }
  
  const source = draggedColumnKey.current;
                      const target = key;
                      if (source && target && source !== target) {
                        const next = [...columnOrder];
                        const sourceIndex = next.indexOf(source);
                        const targetIndex = next.indexOf(target);
                        if (sourceIndex !== -1 && targetIndex !== -1) {
                          next.splice(sourceIndex, 1);
                          next.splice(targetIndex, 0, source);
                          onColumnOrderChange(next);
                        }
                      }
                      draggedColumnKey.current = null;
                      dragOverColumnKey.current = null;
                    }}
                    onDragEnd={() => {
                      draggedColumnKey.current = null;
                      dragOverColumnKey.current = null;
                    }}
                  >
                    {/* Left-aligned columns: the grip sits inside the pl-4 padding, so the label starts where the cell text starts */}
                    {!col.locked && col.align !== "center" && col.align !== "right" && (
                      <GripIcon className="absolute left-px top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-main cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity" />
                    )}
                    <div
                      className="flex items-center gap-1.5 w-full min-w-0"
                      onClick={() => sortable && handleSortClick(key)}
                    >
{!col.locked && (col.align === "center" || col.align === "right") && (
  <GripIcon className="h-3.5 w-3.5 text-main cursor-grab active:cursor-grabbing shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
)}                      <Button
                        variant="ghost"
                        className={cn(
                          "h-auto p-0 gap-1.5 font-medium group hover:bg-transparent table-header-btn truncate flex-1 min-w-0",
                          col.align === "center" ? "text-center justify-center" :
                            col.align === "right" ? "text-right justify-end" :
                              "text-left justify-start"
                        )}
                      >
  <span className={cn("truncate min-w-0", !col.locked && "cursor-grab")}>{col.label}</span>                        {sortable &&
                          (userSorted && sortField === key ? (
                            sortDirection === "asc" ? (
                              <SortAsc className="h-4 w-4 text-primary shrink-0" />
                            ) : (
                              <SortDesc className="h-4 w-4 text-primary shrink-0" />
                            )
                          ) : (
                            <ArrowUpDown className="h-4 w-4 text-main group-hover:text-primary dark:group-hover:text-sky-400 shrink-0 transition-colors" />
                          ))}
                      </Button>
                    </div>

                    <div className="resize-handle" onMouseDown={(e) => handleResizeStart(key, e)}>
                      <div className="resize-indicator">⋮</div>
                    </div>
                  </TableHead>
                );
              })}

              {renderActions && (
                <TableHead
                  style={{ width: ACTIONS_COL_WIDTH, minWidth: ACTIONS_COL_WIDTH, maxWidth: ACTIONS_COL_WIDTH }}
                  className="sticky right-0 z-30 bg-muted hover:bg-muted/80 transition-colors text-right pr-3 text-sm font-medium border-r-0"
                >
                  {actionsHeaderLabel}
                </TableHead>
              )}
            </TableRow>
          </TableHeader>
        </table>
      </div>

      <div
        ref={bodyScrollRef}
        onScroll={handleBodyScroll}
        className="table-scroll-container"
        style={{ minHeight: "280px", maxHeight, overflowX: "auto", overflowY: "auto", scrollbarGutter: "stable" }}
      >
        {/* Badge size standard (size only, never color): every Badge / AssetListBadge in a list cell gets the same padding and text size */}
        <table className="text-sm [&_[data-slot=badge]]:px-2 [&_[data-slot=badge]]:py-px [&_[data-slot=badge]]:text-xs" style={{ tableLayout: "fixed", width: tableWidth, minWidth: "100%" }}>
          <colgroup>
            {selectable && <col style={{ width: CHECKBOX_COL_WIDTH }} />}
            {orderedVisibleKeys.map((key) => (
              <col key={key} style={{ width: columnWidths[key] || defaultColumnWidth }} />
            ))}
            {renderActions && <col style={{ width: ACTIONS_COL_WIDTH }} />}
          </colgroup>
          <TableBody className="border-b border-border">
            {(bodyLoading || (loaderInBody && data.length === 0)) && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={orderedVisibleKeys.length + (selectable ? 1 : 0) + (renderActions ? 1 : 0)}>
                  <div className="flex flex-col items-center justify-center h-[260px]">
                    {bodyLoading ? (
                      <Loader />
                    ) : (
                      <>
                        <Search className="h-12 w-12 text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold text-main">{emptyStateTitle}</h3>
                      </>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            )}
            {!bodyLoading && data.map((row) => {
              const key = rowKey(row);
              return (
                <TableRow
                  key={key}
                  className={`hover:bg-primary/10 ${selectable && selectedRowKeys?.has(key) ? "selected" : ""
                    } ${getRowClassName?.(row) || ""}`}
                >
                  {selectable && (
                    <TableCell
                      style={{ width: CHECKBOX_COL_WIDTH, minWidth: CHECKBOX_COL_WIDTH, maxWidth: CHECKBOX_COL_WIDTH, padding: 0 }}
                    >
                      <div className="flex items-center justify-center w-full h-full">
                        {(!isRowSelectable || isRowSelectable(row)) && (
                          <Checkbox
                            checked={selectedRowKeys.has(key)}
                            onCheckedChange={(checked) => toggleRow(key, !!checked)}
                          />
                        )}
                      </div>
                    </TableCell>
                  )}

                  {orderedVisibleKeys.map((colKey) => {
                    const col = columnMap[colKey];
                    const width = columnWidths[colKey] || defaultColumnWidth;
                    return (
                      <TableCell
                        key={colKey}
                        style={{ width, minWidth: width, maxWidth: width }}
                        className={cn(
                          "px-4 py-2.5 truncate",
                          col.align === "center" ? "text-center" :
                            col.align === "right" ? "text-right" :
                              "text-left"
                        )}
                      >
                        {col.renderCell(row)}
                      </TableCell>
                    );
                  })}

                  {renderActions && (
                    <TableCell
                      style={{ width: ACTIONS_COL_WIDTH, minWidth: ACTIONS_COL_WIDTH, maxWidth: ACTIONS_COL_WIDTH }}
                      className={cn(
                        "relative sticky right-0 z-10 py-2 pr-0 text-right",
                        "after:absolute after:inset-0 after:bg-primary/10 after:opacity-0 after:pointer-events-none after:z-10 group-hover:after:opacity-100 after:transition-opacity",
                        getRowClassName?.(row)?.includes("animate-pulse")
                          ? "action-cell-pending"
                          : "bg-background"
                      )}
                    >
                      {renderActions(row)}
                    </TableCell>
                  )}
                </TableRow>
              );
            })}
          </TableBody>
        </table>
      </div>
    </div>
  );
}

export default ReusableTable
