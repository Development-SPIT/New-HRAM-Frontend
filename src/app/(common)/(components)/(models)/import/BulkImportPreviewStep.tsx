import { ImportPreviewTableHeaderRow } from "@/app/(common)/(components)/ImportModal/ImportPreviewTableHeader";
import { Badge } from "@/app/(common)/(components)/(models)/badge";
import { Button } from "@/app/(common)/(components)/(models)/button";
import { Input } from "@/app/(common)/(components)/(models)/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/app/(common)/(components)/(models)/table";
import { Ban, Edit, Save } from "lucide-react";

interface PreviewColumn {
  key: string;
  label: string;
  editable?: boolean;

}

interface BulkImportPreviewStepProps {
  previewColumns: PreviewColumn[];
  previewData: any[];

  editingRowIndex: number | null;
  editedRowData: any | null;

  onBack: () => void;

  onStartEdit: (index: number) => void;
  onEditChange: (key: string, value: string) => void;
  onSaveEdit: () => void;
  onCancelEdit: () => void;
}

export function BulkImportPreviewStep({
  previewColumns,
  previewData,
  editingRowIndex,
  editedRowData,
  onBack,
  onStartEdit,
  onEditChange,
  onSaveEdit,
  onCancelEdit,
}: BulkImportPreviewStepProps) {
  const firstEditableColumn = previewColumns.find((col) => col.editable !== false);
  // Without an editable column the Edit button would do nothing, so hide it.
  const canEdit = Boolean(firstEditableColumn);
  const cellClass =
    "h-12 whitespace-nowrap border-r border-border px-4 py-2 align-middle text-sm";

  return (
    <div className="space-y-4 py-4">
      {/* ================= Header ================= */}
      <div className="max-xl:flex-wrap max-xl:gap-2 flex justify-between">
        <div>
          <h3 className="font-medium">Preview Import Data</h3>
          <p className="text-sm text-main">{previewData.length} {previewData.length === 1 ? "record" : "records"}</p>
        </div>
        <Button type="button" variant="outline" onClick={onBack}>
          Back
        </Button>
      </div>

      {/* ================= Table ================= */}
      {/* NA-2914: columns size to content; header aligned + sticky.
          Actions and Status stay in view while scrolling sideways. */}
      <div className="table-scroll-container max-h-96 overflow-auto rounded-lg border border-border">
        <Table
          className="w-max min-w-full"
          containerClassName="overflow-visible"
        >
          <TableHeader className="sticky top-0 z-20 bg-muted">
            <ImportPreviewTableHeaderRow
              className="bg-muted"
              columns={previewColumns}
              leadingColumns={
                canEdit
                  ? [{ key: "actions", label: "Actions", className: "sticky left-0 z-10 w-24 min-w-24 bg-muted text-center" }]
                  : []
              }
              trailingColumns={[{ key: "status", label: "Status", className: "sticky right-0 z-10 min-w-[120px] border-l bg-muted" }]}
            />
          </TableHeader>

          <TableBody>
            {previewData.map((row, i) => {
              const hasErrors = Boolean(row.errors?.length);
              // Pinned cells need a solid fill, or scrolled text shows through.
              const rowFill = hasErrors ? "bg-[color-mix(in_srgb,#ef4444_10%,var(--background))]" : "bg-background";

              return (
                <TableRow key={i} className={`${rowFill} hover:bg-transparent`}>
                  {/* Actions */}
                  {canEdit && (
                    <TableCell className={`${cellClass} ${rowFill} sticky left-0 z-10`}>
                      <div className="flex items-center justify-center gap-1">
                        {editingRowIndex === i ? (
                          <>
                            <Button type="button" size="icon" variant="ghost" className="h-8 w-8" aria-label="Save row edit" title="Save row edit" onClick={onSaveEdit}>
                              <Save className="h-4 w-4" />
                            </Button>
                            <Button type="button" size="icon" variant="ghost" className="h-8 w-8" aria-label="Cancel row edit" title="Cancel row edit" onClick={onCancelEdit}>
                              <Ban className="h-4 w-4" />
                            </Button>
                          </>
                        ) : (
                          <Button type="button" size="icon" variant="ghost" className="h-8 w-8" aria-label={`Edit row ${i + 1}`} title={`Edit row ${i + 1}`} onClick={() => onStartEdit(i)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  )}

                  {previewColumns.map((col: any) => (
                    <TableCell key={col.key} className={`${cellClass} min-w-[140px]`}>
                      {editingRowIndex === i && col.editable !== false ? (
                        <Input
                          className="h-8 min-w-[140px]"
                          value={editedRowData?.[col.key] ?? ""}
                          autoFocus={col.key === firstEditableColumn?.key}
                          aria-label={`Edit ${col.label}`}
                          onChange={(e) => onEditChange(col.key, e.target.value)}
                        />
                      ) : (
                        <span
                          className={
                            hasErrors && col.required && !row[col.key]
                              ? "text-red-600 dark:text-red-400 font-medium"
                              : ""
                          }
                        >
                          {typeof row[col.key] === "boolean"
                            ? row[col.key]
                              ? "Yes"
                              : "No"
                            : row[col.key] || (row[col.key] === 0 ? 0 : "-")}
                        </span>
                      )}
                    </TableCell>
                  ))}

                  {/* Status */}
                  <TableCell className={`${cellClass} ${rowFill} sticky right-0 z-10 border-l`}>
                    {hasErrors ? (
                      <div className="space-y-1">
                        <Badge variant="destructive">Error</Badge>
                        <ul className="max-w-[240px] whitespace-normal text-xs text-red-600 dark:text-red-400">
                          {row.errors.map((err: string, idx: number) => (
                            <li key={idx}>{err}</li>
                          ))}
                        </ul>
                      </div>
                    ) : (
                      <Badge className="bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300">Ready</Badge>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
