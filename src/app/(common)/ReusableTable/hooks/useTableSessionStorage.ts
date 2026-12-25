import { useEffect } from "react";

interface Props {
  storageKey?: string;
  columnOrder: string[];
  visibleColumns: Record<string, boolean>;
  columnWidths: Record<string, number>;
}

export function useTableSessionStorage({
  storageKey,
  columnOrder,
  visibleColumns,
  columnWidths,
}: Props) {
  useEffect(() => {
    if (!storageKey) return;

    sessionStorage.setItem(
      storageKey,
      JSON.stringify({
        columnOrder,
        visibleColumns,
        columnWidths,
      })
    );
  }, [
    storageKey,
    columnOrder,
    visibleColumns,
    columnWidths,
  ]);

  const clear = () => {
    if (storageKey) {
      sessionStorage.removeItem(storageKey);
    }
  };

  return { clear };
}