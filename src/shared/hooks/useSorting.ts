// 🔹 useSorting.ts
import { useState, useMemo } from "react";

export type SortDirection = "asc" | "desc" | null;

export interface SortConfig {
  key: string;
  direction: SortDirection;
}

export interface UseSortingOptions {
  initialSort?: SortConfig;
}

export function useSorting<T>(data: T[], options: UseSortingOptions = {}) {
  const [sortConfig, setSortConfig] = useState<SortConfig>(
    options.initialSort || { key: "", direction: null }
  );

  const sortedData = useMemo(() => {
    if (!sortConfig.key || !sortConfig.direction) {
      return data;
    }

    return [...data].sort((a, b) => {
      const aValue = getNestedValue(a, sortConfig.key);
      const bValue = getNestedValue(b, sortConfig.key);

      // Empty (null or "") is the lowest value: first ascending, last
      // descending, the same rule as the server-sorted lists.
      const aEmpty = aValue == null || aValue === "";
      const bEmpty = bValue == null || bValue === "";
      if (aEmpty && bEmpty) return 0;
      if (aEmpty) return sortConfig.direction === "asc" ? -1 : 1;
      if (bEmpty) return sortConfig.direction === "asc" ? 1 : -1;

      let comparison = 0;

      if (typeof aValue === "string" && typeof bValue === "string") {
        comparison = aValue.toLowerCase().localeCompare(bValue.toLowerCase());
      } else if (typeof aValue === "number" && typeof bValue === "number") {
        comparison = aValue - bValue;
      } else if (aValue instanceof Date && bValue instanceof Date) {
        comparison = aValue.getTime() - bValue.getTime();
      } else {
        comparison = String(aValue)
          .toLowerCase()
          .localeCompare(String(bValue).toLowerCase());
      }

      return sortConfig.direction === "desc" ? comparison * -1 : comparison;
    });
  }, [data, sortConfig]);

  const requestSort = (key: string) => {
    let direction: SortDirection = "asc";

    if (sortConfig.key === key) {
      if (sortConfig.direction === "asc") {
        direction = "desc";
      } else if (sortConfig.direction === "desc") {
        direction = null;
      } else {
        direction = "asc";
      }
    }

    setSortConfig({ key, direction });
  };

  const clearSort = () => {
    setSortConfig({ key: "", direction: null });
  };

  return {
    sortedData,
    sortConfig,
    requestSort,
    clearSort,
  };
}


// Helper function to get nested object values
function getNestedValue(obj: any, path: string): any {
  return path.split('.').reduce((current, key) => {
    return current?.[key];
  }, obj);
}

// Utility functions for common sort operations
