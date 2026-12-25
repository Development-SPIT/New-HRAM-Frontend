"use client";

import type { Key, ReactNode } from "react";
import { cn } from "@/app/(common)/utils/utils";

type ImportPreviewHeaderColumn = {
  key: Key;
  label: ReactNode;
  className?: string;
};

type ImportPreviewTableHeaderRowProps = {
  columns: ImportPreviewHeaderColumn[];
  leadingColumns?: ImportPreviewHeaderColumn[];
  trailingColumns?: ImportPreviewHeaderColumn[];
  className?: string;
};

const headerCellClassName =
  "h-10 w-auto min-w-[140px] whitespace-nowrap border-r border-border px-4 py-3 text-left align-middle text-xs font-semibold text-foreground last:border-r-0";

export function ImportPreviewTableHeaderRow({
  columns,
  leadingColumns = [],
  trailingColumns = [],
  className,
}: ImportPreviewTableHeaderRowProps) {
  return (
    <tr className={cn("border-b bg-muted/70 text-foreground", className)}>
      {[...leadingColumns, ...columns, ...trailingColumns].map((column) => (
        <th
          key={column.key}
          scope="col"
          className={cn(headerCellClassName, column.className)}
        >
          {column.label}
        </th>
      ))}
    </tr>
  );
}