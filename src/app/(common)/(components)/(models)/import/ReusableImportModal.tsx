"use client"
import { Button } from "@/app/(common)/(components)/(models)/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/app/(common)/(components)/(models)/dialog";
import axios from "axios";
import {
  Upload
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import * as XLSX from 'xlsx';
import { BulkImportCompleteStep } from "@/app/(common)/(components)/(models)/import/BulkImportCompleteStep";
import { BulkImportPreviewStep } from "@/app/(common)/(components)/(models)/import/BulkImportPreviewStep";
import { BulkImportUploadStep } from "@/app/(common)/(components)/(models)/import/BulkImportUploadStep";
import {
  SAFE_XLSX_READ_OPTIONS,
  validateExcelImportFile,
} from "@/app/(common)/(components)/(models)/import/validateExcelFile";

const ReusableImportModel = ({
  open,
  onOpenChange,
  title,
  description,
  downloadTemplate,
  headers,
  previewColumns,
  parseRowsToPayload,
  uploadUrl,
  onSuccess,
  headerRowNumber,
  warningMessage,
  extraUploadContent,
  resetSignal,
  onHeaderDetected
}: any) => {

  // ===========================
  // State Management
  // ===========================
  const [importFile, setImportFile] = useState<File | null>(null);
  const isAutoDetectingRef = useState({ current: false })[0];
  const [importErrors, setImportErrors] = useState<string[]>([]);
  const [importPreviewData, setImportPreviewData] = useState<any[]>([]);
  const [importStep, setImportStep] = useState<"upload" | "preview" | "processing" | "complete">("upload");

  useEffect(() => {
    // Only reset if user manually toggles mode, not during file auto-detection
    if (isAutoDetectingRef.current) return;
    setImportFile(null);
    setImportErrors([]);
    setImportPreviewData([]);
    setImportStep("upload");
  }, [resetSignal]);

  useEffect(() => {
    if (open) {
      resetImportState();
    }
  }, [open]);

  const [isProcessingImport, setIsProcessingImport] = useState(false);
  const [createdCount, setCreatedCount] = useState(0);
  const [errorCount, setErrorCount] = useState(0);

  const [successItems, setSuccessItems] = useState<any[]>([]);
  const [errorItems, setErrorItems] = useState<any[]>([]);

  const [editingRowIndex, setEditingRowIndex] = useState<number | null>(null);
  const [editedRowData, setEditedRowData] = useState<any | null>(null);

  // ===========================
  // File Upload & Validation
  // ===========================
  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    // Reset previous state
    setImportErrors([]);
    setImportPreviewData([]);
    setImportFile(file || null);

    if (!file) return;

    const fileError = validateExcelImportFile(file);
    if (fileError) {
      setImportErrors([fileError]);
      setImportFile(null);
      return;
    }

    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data, SAFE_XLSX_READ_OPTIONS);
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json<any[]>(sheet, { header: 1 });

      // Convert header row number to 0-based index
      const headerIndex = (headerRowNumber ?? 1) - 1;
      const headerRow = jsonData[headerIndex];

      // ===========================
      // Header Validation
      // ===========================

      let effectiveHeaders = headers;
      if (typeof onHeaderDetected === 'function') {
        isAutoDetectingRef.current = true;
        effectiveHeaders = onHeaderDetected(headerRow) || headers;
        setTimeout(() => { isAutoDetectingRef.current = false; }, 400);
      }

      const isHeaderValid =
        headerRow &&
        effectiveHeaders.every((expected: any, i: any) => {
          const cleanExpected = expected.replace(/\*/g, "").trim().toLowerCase();
          const cleanActual = (headerRow[i] || "")
            .replace(/\*/g, "")
            .trim()
            .toLowerCase();
          return cleanExpected === cleanActual;
        });

      if (!isHeaderValid) {
        setImportErrors(["Invalid header. Please use the correct template."]);
        return;
      }

      // ===========================
      // Parse Data Rows
      // ===========================
      const rows = jsonData
        .slice(headerIndex + 1)
        .filter((row) => row.some((val) => val));

      const parsed = parseRowsToPayload(rows);

      // ===========================
      // Enrich with Preview Errors
      // ===========================
      const getRowErrors = (entry: any) => {
        return previewColumns
          .map((col: any) => {
            if (col.required && !entry[col.key]) {
              return `${col.label} is required`;
            }
            // validate(value, row): row lets a column depend on another one
            if (col.validate && (entry[col.key] || col.validateEmpty)) {
              const customErr = col.validate(entry[col.key], entry);
              if (customErr) return customErr;
            }
            return null;
          })
          .filter(Boolean);
      };

      const enriched = parsed.map((entry: any) => {
        const errors = getRowErrors(entry);
        return { ...entry, errors };
      });

      setImportPreviewData(enriched);
      setImportStep("preview");
    } catch (err) {
      console.error("File parsing error:", err);
      setImportErrors([
        "Failed to parse file. Please ensure it's a valid .xlsx file.",
      ]);
    } finally {
      if (e.target) {
        e.target.value = "";
      }
    }
  };





  // ===========================
  // Inline Editing
  // ===========================
  const startEditing = (index: number) => {
    setEditingRowIndex(index);
    setEditedRowData({ ...importPreviewData[index] });
  };

  const handleEditChange = (key: string, value: string) => {
    setEditedRowData((prev: any) => ({ ...prev, [key]: value }));
  };

  const saveEdit = () => {
    if (editedRowData && editingRowIndex !== null) {
      const newErrors = previewColumns
        .map((col: any) => {
          if (col.required && !editedRowData[col.key]) {
            return `${col.label} is required`;
          }
          if (col.validate && (editedRowData[col.key] || col.validateEmpty)) {
            const customErr = col.validate(editedRowData[col.key], editedRowData);
            if (customErr) return customErr;
          }
          return null;
        })
        .filter(Boolean);

      const updated = [...importPreviewData];
      updated[editingRowIndex] = {
        ...editedRowData,
        errors: newErrors,
      };

      setImportPreviewData(updated);
      setEditingRowIndex(null);
      setEditedRowData(null);
    }
  };

  const cancelEdit = () => {
    setEditingRowIndex(null);
    setEditedRowData(null);
  };

  // ===========================
  // Submit Import
  // ===========================
  const processImport = async () => {
    setImportStep("processing");
    setIsProcessingImport(true);

    try {
      const payload = importPreviewData.map(({ errors, ...rest }) => rest);

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}${uploadUrl}`,
        payload,
        {
          headers: {
            "Content-Type": "application/json",
          },
          withCredentials: true,
        }
      );

      const data = response.data?.data ?? {};
      const created = Number(data?.created_count ?? data?.created_records?.length ?? 0);
      const errorRecords: any[] = data?.error_records ?? [];
      const failed = errorRecords.length;
      const total = Number(data?.total_rows ?? importPreviewData.length);

      setCreatedCount(created);
      setErrorCount(failed);

      setSuccessItems(data?.created_records ?? []);
      setErrorItems(errorRecords);

      setImportStep("complete");

      // NA-2842: the message must match the result, not just "HTTP 2xx"
      const serverMsg = response.data?.message;
      if (created === 0) {
        toast.error(serverMsg || `Import failed: none of the ${total} rows were imported`);
      } else if (failed > 0) {
        toast.warning(serverMsg || `${created} of ${total} rows imported, ${failed} failed`);
      } else {
        toast.success(serverMsg || `All ${created} rows imported successfully`);
      }

      if (created > 0) onSuccess?.();
    } catch (error) {
      let serverMsg = "";

      if (axios.isAxiosError(error)) {
        const m = error.response?.data?.message;
        serverMsg =
          (Array.isArray(m) ? m.join(", ") : m) ||
          error.response?.data?.error ||
          "";
      } else if (error instanceof Error && error.message) {
        serverMsg = error.message;
      }

      const fallbackMsg = "Import failed. Please try again later.";
      toast.error(serverMsg || fallbackMsg);
      setImportErrors(
        serverMsg && serverMsg !== fallbackMsg
          ? [serverMsg, fallbackMsg]
          : [fallbackMsg]
      );
      setImportStep("preview");
    } finally {
      setIsProcessingImport(false);
    }
  };

  const handleImportComplete = () => {
  resetImportState();
  onOpenChange?.(false); // 👈 THIS will close modal
};

  const resetImportState = () => {
    setImportStep("upload");
    setImportFile(null);
    setImportErrors([]);
    setImportPreviewData([]);
    setEditingRowIndex(null);
    setEditedRowData(null);
    setCreatedCount(0);
    setErrorCount(0);
    setSuccessItems([]);
    setErrorItems([]);
  };

  const handleBackToUpload = () => {
    resetImportState();
  };
  
  return (
    <>
      <Dialog
        open={open}
        onOpenChange={(o) => {
          if (!o && !isProcessingImport) {
            resetImportState();
            onOpenChange?.(false);
          }
        }}
      >
        <DialogContent
          onInteractOutside={(e) => e.preventDefault()}
          className="
          !w-[95vw]
          !max-w-[95vw]
          sm:!max-w-[95vw]
          md:!max-w-[90vw]
          lg:!max-w-[85vw]
          xl:!max-w-[65rem]
          !h-[90vh]
          !max-h-[90vh]
          flex flex-col overflow-hidden
        "
        >
          {/* ================= Header ================= */}
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              {title}
            </DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>

          {/* ================= Body ================= */}
          <div className="flex-1 overflow-auto">

            {/* ================= Upload ================= */}
            {importStep === "upload" && (
              <BulkImportUploadStep
                importFile={importFile}
                importErrors={importErrors}
                onDownloadTemplate={downloadTemplate}
                onFileUpload={handleFileUpload}
                onClearFile={() => {
                  setImportFile(null);
                  setImportErrors([]);
                  setImportPreviewData([]);
                }}
                disableUpload={false}
                helperText="Only .xlsx files are supported"
                warningMessage={warningMessage}
                extraUploadContent={extraUploadContent}
              />
            )}

            {/* ================= Preview ================= */}
            {importStep === "preview" && (
              
              <BulkImportPreviewStep
                previewColumns={previewColumns}
                previewData={importPreviewData}
                editingRowIndex={editingRowIndex}
                editedRowData={editedRowData}
                onBack={handleBackToUpload}
                onStartEdit={startEditing}
                onEditChange={handleEditChange}
                onSaveEdit={saveEdit}
                onCancelEdit={cancelEdit}
              />
            )}

            {/* ================= Processing ================= */}
            {importStep === "processing" && (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="animate-spin h-10 w-10 border-4 border-blue-300 dark:border-blue-700 border-t-blue-600 rounded-full" />
                <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">Processing...</p>
              </div>
            )}

            {/* ================= Complete ================= */}
            {importStep === "complete" && (
              <BulkImportCompleteStep
                createdCount={createdCount}
                errorCount={errorCount}
                totalCount={importPreviewData.length}
                successData={successItems}
                errorData={errorItems}
                previewColumns={previewColumns}
                entityName={title}
              />
            )}
          </div>

          {/* ================= Footer ================= */}
          <DialogFooter>
            {importStep === "preview" && (
              <Button
                onClick={processImport}
                type="button"
                disabled={editingRowIndex !== null || importPreviewData.some((r: any) => r.errors?.length)}
              >
                Import {importPreviewData.length}
              </Button>
            )}

            {importStep === "complete" && (
              <Button onClick={handleImportComplete}>
                Done
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>

  )
}

export default ReusableImportModel
