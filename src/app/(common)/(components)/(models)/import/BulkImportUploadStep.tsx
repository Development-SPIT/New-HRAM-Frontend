import { Button } from "@/app/(common)/(components)/(models)/button";
import { AlertTriangle, CheckCircle, Download, FileText, Upload, X } from "lucide-react";
import { Label } from "@/app/(common)/(components)/(models)/label";
import { Alert, AlertDescription, AlertTitle } from "@/app/(common)/(components)/(models)/alert";

type BulkImportUploadStepProps = {
  instructions?: string[];
  downloadTitle?: string;
  downloadDescription?: string;

  importFile: File | null;
  importErrors?: string[];

  onDownloadTemplate: () => void;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;

  /** optional for multiple dialogs */
  inputId?: string;

  /** optional UX control */
  disableUpload?: boolean;
  helperText?: string;
  warningMessage?: string;
  extraUploadContent?: React.ReactNode;
};

export function BulkImportUploadStep({
  instructions = [
    "Download the Excel template",
    "Fill in data as per format",
    "Upload the file",
    "Review and confirm",
  ],
  downloadTitle = "Download Excel Template",
  downloadDescription = "Required format for import",
  importFile,
  importErrors = [],
  onDownloadTemplate,
  onFileUpload,
  inputId = "excel-upload",
  disableUpload = false,
  helperText,
  warningMessage,
  extraUploadContent,
  onClearFile,
}: BulkImportUploadStepProps & { onClearFile?: () => void }) {
  return (
    <div className="space-y-6 py-4">

      {/* ================= Instructions ================= */}
      <div className="bg-background/50 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <div className="bg-blue-100 dark:bg-blue-900/30 p-2 rounded-lg">
            <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h3 className="font-medium text-foreground mb-2">How to import:</h3>
            <ol className="text-main space-y-1 list-decimal list-inside">
              {instructions.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      {warningMessage && (
        <Alert className="mt-4 border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-950/30">
          <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400" />
          <AlertTitle className="text-red-700 dark:text-red-400">
            Warning
          </AlertTitle>
          <AlertDescription className="text-red-600 dark:text-red-400">
            {warningMessage}
          </AlertDescription>
        </Alert>
      )}

      {extraUploadContent}

      {/* ================= Template Download ================= */}
      <div className="max-xl:flex-wrap max-xl:gap-2 flex items-center justify-between p-4 border border-border rounded-lg">
        <div className="flex items-center gap-3">
          <div className="bg-green-100 dark:bg-green-900/30 p-2 rounded-lg">
            <Download className="h-5 w-5 text-green-600 dark:text-green-400" />
          </div>
          <div>
            <h4 className="font-medium text-main">{downloadTitle}</h4>
            <p className="text-sm text-main">{downloadDescription}</p>
          </div>
        </div>
        <Button
          onClick={onDownloadTemplate}
          variant="outline"
          className="flex items-center gap-2"
        >
          <Download className="h-4 w-4" />
          Download
        </Button>
      </div>

      {/* ================= File Upload ================= */}
      <div className="space-y-4">
        <Label className="text-sm font-medium">Upload Excel File</Label>

        <div
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors
            ${disableUpload
              ? "border-border  bg-gray-50 dark:bg-gray-900/40 cursor-not-allowed"
              : "border-border  hover:border-blue-400"
            }`}
        >
          <div className="space-y-4">
            <div className="mx-auto w-12 h-12 bg-gray-100 dark:bg-gray-700/50 rounded-lg flex items-center justify-center">
              <Upload className="h-6 w-6 text-gray-400" />
            </div>

            <p className="text-sm font-medium text-main">
              Choose an Excel file to upload
            </p>
            {helperText && <p className="text-xs text-main">{helperText}</p>}

            <div>
              <input
                type="file"
                accept=".xlsx"
                onChange={onFileUpload}
                onClick={(e) => {
                  (e.target as HTMLInputElement).value = "";
                }}
                className="hidden"
                id={inputId}
                disabled={disableUpload}
              />
              <label
                htmlFor={inputId}
                className={`inline-flex items-center px-4 py-2 border rounded-md shadow-sm text-sm font-medium
                  ${disableUpload
                    ? "border-border  text-gray-400 bg-gray-100 dark:bg-gray-700/50 cursor-not-allowed"
                    : "border-border  text-gray-700 dark:text-gray-300 bg-white dark:bg-card hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer"
                  }`}
              >
                Select Excel File
              </label>
            </div>
          </div>
        </div>

        {importFile && (
          <div className="max-xl:flex-wrap max-xl:gap-2 flex items-center justify-between p-2.5 rounded-lg border border-green-200 dark:border-green-800 bg-green-50/60 dark:bg-green-950/30 text-sm text-green-700 dark:text-green-300">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
              <span>Selected: <strong className="font-semibold">{importFile.name}</strong></span>
            </div>
            {onClearFile && (
              <button
                type="button"
                onClick={onClearFile}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-1 rounded transition-colors"
                title="Remove selected file"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </div>



      {/* ================= Validation Errors ================= */}
      {importErrors.length > 0 && (
        <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400 mt-0.5" />
            <ul className="text-sm text-red-800 dark:text-red-300 space-y-1 max-h-32 overflow-y-auto">
              {importErrors.map((err, i) => (
                <li key={i}>• {err}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

    </div>
  );
}
