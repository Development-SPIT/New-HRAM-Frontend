import React from "react";
import { TableHead } from "@/app/(common)/(components)/(models)/table";
import { Button } from "@/app/(common)/(components)/(models)/button";
import { ArrowDown, ArrowUp, ArrowUpDown, Search } from "lucide-react";
import { SortDirection } from "@/shared/hooks/useSorting";
import { cn } from "@/app/(common)/utils/utils";

// These live in other files because Agent Discovery or the sidebar imports them there.
// Import them from this file.
export {
  ReusableTable,
  type DataTableColumn,
  type DataTableProps,
} from "@/app/(common)/ReusableTable/ReusableTable";
export { SelectionBar, type SelectionBarProps } from "@/app/(common)/(components)/CommonCode/SelectionBar";

interface SortableTableHeaderProps {
  title?: string;
  field?: string;
  sortKey?: string;
  currentSort?: { field: string; direction: SortDirection } | null;
  onSort?: (field: string) => void;
  className?: string;
  align?: "left" | "center" | "right";
  children?: React.ReactNode;
}

export function SortableTableHeader({
  title,
  field,
  sortKey,
  currentSort,
  onSort,
  className,
  align = "left",
  children,
}: SortableTableHeaderProps) {
  const sortField = sortKey || field;
  const isActive = currentSort?.field === sortField;
  const direction = isActive ? currentSort?.direction : null;

  const getSortIcon = () => {
    if (!isActive || direction === null) {
      return <ArrowUpDown className="h-4 w-4 opacity-50 transition-opacity" />;
    }

    if (direction === 'asc') {
      return <ArrowUp className="h-4 w-4 text-primary transition-colors" />;
    }

    return <ArrowDown className="h-4 w-4 text-primary transition-colors" />;
  };

  const getTextAlignment = () => {
    switch (align) {
      case "center":
        return "justify-center";
      case "right":
        return "justify-end";
      default:
        return "justify-start";
    }
  };

  const getContentAlignment = () => {
    switch (align) {
      case "center":
        return "text-center";
      case "right":
        return "text-right";
      default:
        return "text-left";
    }
  };

  const displayText = children || title;

  return (
    <TableHead className={cn("p-0 sortable-table-header", className)}>
      <Button
        variant="ghost"
        onClick={() => onSort && onSort(sortField || "")}
        className={cn(
          "sortable-header-button",
          "h-full w-full px-4 py-3 font-medium text-sm",
          "hover:bg-primary hover:text-white",
          "focus:bg-primary focus:text-white",
          "border-0 rounded-none",
          "flex items-center gap-2 transition-all duration-200",
          getTextAlignment(),
          isActive && "text-primary"
        )}
      >
        <span className={cn("sortable-header-text flex-1", getContentAlignment())}>
          {displayText}
        </span>
        <span className="sort-arrow min-w-4 flex items-center justify-center">
          {getSortIcon()}
        </span>
      </Button>
    </TableHead>
  );
}

// Regular non-sortable table header for consistency
interface RegularTableHeaderProps {
  title?: string;
  className?: string;
  align?: "left" | "center" | "right";
  children?: React.ReactNode;
}

export function RegularTableHeader({
  title,
  className,
  align = "left",
  children,
}: RegularTableHeaderProps) {
  const getAlignment = () => {
    switch (align) {
      case "center":
        return "text-center";
      case "right":
        return "text-right";
      default:
        return "text-left";
    }
  };

  const displayText = children || title;

  return (
    <TableHead className={cn(
      "font-medium text-sm px-4 py-3",
      "text-foreground",
      "border-0",
      getAlignment(),
      className
    )}>
      <div className="flex items-center h-full">
        {displayText}
      </div>
    </TableHead>
  );
}
export function TableToolbar({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mb-3 mt-8">
      <div className="flex flex-col sm:flex-row gap-4">
        {children}
      </div>
    </div>
  );
}

/** Empty state — same markup as ReusableTable's "No Data found". */
export function NoDataState({
  title = "No Data found",
  description,
  actions,
  compact,
}: {
  title?: string;
  description?: string;
  actions?: React.ReactNode;
  compact?: boolean;
}) {
  return (
    <div className="rounded-md border border-border">
      <div className={`flex flex-col items-center justify-center ${compact ? "py-10" : "h-[60vh]"}`}>
        <Search className="h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-semibold text-main">{title}</h3>
        {description && <p className="text-sm text-main mt-2">{description}</p>}
        {actions && <div className="mt-4 flex gap-3">{actions}</div>}
      </div>
    </div>
  );
}
