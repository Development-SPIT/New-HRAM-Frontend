const ALLOWED_EXCEL_EXTENSIONS = [".xlsx", ".xls"] as const;
const MAX_EXCEL_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

export const SAFE_XLSX_READ_OPTIONS = {
  type: "array" as const,
  cellFormula: false,
  cellHTML: false,
  cellStyles: false,
};

/**
 * Validates an uploaded spreadsheet before passing its bytes to SheetJS (`xlsx`),
 * rejecting oversized, empty, or non-Excel files early.
 */
export function validateExcelImportFile(file: File): string | null {
  const lowerName = file.name.toLowerCase();
  const hasValidExt = ALLOWED_EXCEL_EXTENSIONS.some((ext) =>
    lowerName.endsWith(ext)
  );
  if (!hasValidExt) {
    return "Invalid file type. Please upload an .xlsx or .xls Excel file.";
  }
  if (file.size <= 0) {
    return "The selected Excel file is empty.";
  }
  if (file.size > MAX_EXCEL_FILE_BYTES) {
    return "File size exceeds the 10 MB limit for Excel imports.";
  }
  return null;
}
