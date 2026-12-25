import { ImportPreviewTableHeaderRow } from "@/app/(common)/(components)/ImportModal/ImportPreviewTableHeader";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/app/(common)/(components)/(models)/table";
import { CheckCircle, AlertTriangle, XCircle } from "lucide-react";


type BulkImportCompleteStepProps = {
  createdCount: number;
  errorCount: number;
  totalCount?: number;
  successData: any[];
  errorData: any[];
  previewColumns: { key: string; label: string }[];
  entityName: string; // "Vendor" | "Project" | "Branch"
};

export function BulkImportCompleteStep({
  createdCount,
  errorCount,
  totalCount,
  successData,
  errorData,
  previewColumns,
  entityName,
}: BulkImportCompleteStepProps) {








  const outcome =
    createdCount === 0 ? "failed" : errorCount > 0 ? "partial" : "success";
  const OutcomeIcon =
    outcome === "success" ? CheckCircle : outcome === "partial" ? AlertTriangle : XCircle;
  const hasRowNo = errorData.some((r: any) => r?.row !== undefined && r?.row !== null);

  return (
    <div className="space-y-6 py-6">

      {/* ================= Status ================= */}
      {/* NA-2842: outcome from the counts — not always "Import Completed!" */}
      <div className="flex flex-col items-center justify-center space-y-4">
        <div
          className={`w-16 h-16 rounded-full flex items-center justify-center ${outcome === "success"
              ? "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"
              : outcome === "partial"
                ? "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400"
                : "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400"
            }`}
        >
          <OutcomeIcon className="w-8 h-8" />
        </div>

        <div className="text-center">
          <h3 className="font-medium text-muted-foreground mb-2">
            {outcome === "success"
              ? "Import Completed!"
              : outcome === "partial"
                ? "Import completed with errors"
                : "Import failed"}
          </h3>

          {typeof totalCount === "number" && totalCount > 0 && (
            <p className="text-sm text-muted-foreground">{totalCount} rows in file</p>
          )}

          <p className="text-sm text-muted-foreground">
            <strong className="text-green-600 dark:text-green-400">{createdCount}</strong>{" "}
            {entityName} created successfully
          </p>

          <p className="text-sm text-main">
            <strong className="text-red-600 dark:text-red-400">{errorCount}</strong>{" "}
            {entityName} failed
          </p>
        </div>
      </div>

      {/* ================= Success Table ================= */}
      {successData.length > 0 && (
        <div className="space-y-2">
          <h4 className="font-medium text-green-800 dark:text-green-300">
            Successfully Imported ({createdCount})
          </h4>

          <div className="border rounded-lg overflow-hidden">
            <div className="max-h-56 overflow-y-auto overflow-x-auto">
              <Table className="min-w-max table-auto">
                <TableHeader>
                  <ImportPreviewTableHeaderRow columns={previewColumns} />
                </TableHeader>

                <TableBody>
                  {successData.map((row, i) => (
                    <TableRow key={i}>
                      {previewColumns.map((col) => (
                        <TableCell key={col.key}>
                          {row[col.key]}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      )}

      {/* ================= Error Table ================= */}
      {errorData.length > 0 && (
        <div className="space-y-2">
          <h4 className="font-medium text-red-800 dark:text-red-300">
            Failed Imports ({errorCount})
          </h4>

          <div className="border rounded-lg overflow-hidden">
            <div className="max-h-56 overflow-y-auto overflow-x-auto">
              <Table className="min-w-max table-auto">
                <TableHeader>
                  <ImportPreviewTableHeaderRow
                    columns={previewColumns}
                    leadingColumns={hasRowNo ? [{ key: "row", label: "Row", className: "min-w-[80px]" }] : []}
                    trailingColumns={[{ key: "reason", label: "Reason" }]}
                  />
                </TableHeader>

                <TableBody>
                  {errorData.map((row, i) => (
                    <TableRow key={i} className="bg-red-50 dark:bg-red-950/30">
                      {hasRowNo && <TableCell>{row.row ?? "-"}</TableCell>}
                      {previewColumns.map((col) => (
                        <TableCell key={col.key}>
                          {row[col.key]}
                        </TableCell>
                      ))}
                      <TableCell className="text-red-600 dark:text-red-400">
                        {row.reason || row.error || "Failed"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
