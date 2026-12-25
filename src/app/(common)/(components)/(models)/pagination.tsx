import React from "react";
import { Button } from "@/app/(common)/(components)/(models)/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/(common)/(components)/(models)/select";
import { ChevronLeft, ChevronRight, ChevronsRight } from "lucide-react";

// These live in other files because Agent Discovery or the sidebar imports them there.
// Import them from this file.
export { default as SmartPagination } from "@/app/(common)/(components)/CommonCode/SmartPagination";

interface PaginationProps {
    currentPage: number;
    totalPages: number;
    itemsPerPage: number;
    totalItems: number;
    onPageChange: (page: number) => void;
    onItemsPerPageChange: (value: number) => void;
    rowsPerPageOptions?: number[];
    firstPageIcon?: string;
    lastPageIcon?: string;
}

export const Pagination: React.FC<PaginationProps> = ({
    currentPage,
    totalPages,
    itemsPerPage,
    totalItems,
    onPageChange,
    onItemsPerPageChange,
    rowsPerPageOptions = [5, 10, 15, 20, 50, 100],
    firstPageIcon,
    lastPageIcon,
}) => {

    const noData = totalItems === 0 || totalPages === 0;

    return (
        <div className="max-xl:flex-wrap max-xl:gap-2 flex text-foreground items-center rounded-lg justify-between px-6 py-2">
            {/* Left side - Show entries info */}
            <div className="text-sm text-main">
                {noData ? (
                    "No entries to display"
                ) : (
                    <>Showing {(((currentPage - 1) * itemsPerPage) + 1).toLocaleString()} to {Math.min(currentPage * itemsPerPage, totalItems).toLocaleString()} of {totalItems.toLocaleString()} entries</>
                )}
            </div>

            {/* Right side - Controls */}
            <div className="flex items-center gap-6">
                {/* Rows per page selector */}
                <div className="flex items-center gap-2">
                    <span className="text-sm text-main">Rows per page:</span>
                    <Select
                        value={itemsPerPage?.toString()}
                        onValueChange={(val) => onItemsPerPageChange(Number(val))}
                    >
                        <SelectTrigger className="w-[70px] h-8 border border-border bg-background hover:border-gray-300 dark:hover:border-gray-700 hover:bg-background">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {rowsPerPageOptions.map((opt) => (
                                <SelectItem key={opt} value={opt.toString()}>
                                    {opt}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                {/* Pagination controls */}
                <div className="max-xl:flex-wrap flex items-center gap-1">
                    {/* First page */}
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onPageChange(1)}
                        disabled={noData || currentPage === 1}
                        className="h-8 w-8 p-0"
                    >
                        <ChevronsRight className="h-4 w-4 rotate-180" />
                    </Button>

                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
                        disabled={noData || currentPage === 1}
                        className="h-8 w-8 p-0"
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </Button>

                    {/* Page numbers */}
                    {(() => {
                        const pages: (number | string)[] = [];
                        const maxPagesToShow = 5;

                        let startPage = Math.max(1, currentPage - 2);
                        let endPage = Math.min(totalPages, startPage + maxPagesToShow - 1);

                        if (endPage - startPage < maxPagesToShow - 1) {
                            startPage = Math.max(1, endPage - maxPagesToShow + 1);
                        }

                        // First page + ellipsis
                        if (startPage > 1) {
                            pages.push(1);
                            if (startPage > 2) pages.push("...");
                        }

                        // Main pages
                        for (let i = startPage; i <= endPage; i++) {
                            pages.push(i);
                        }

                        // Ellipsis + last page
                        if (endPage < totalPages) {
                            if (endPage < totalPages - 1) pages.push("...");
                            pages.push(totalPages);
                        }

                        return pages.map((pageNum, idx) => {
                            const isActive = pageNum === currentPage;

                            if (pageNum === "...") {
                                return (
                                    <span key={`ellipsis-${idx}`} className="px-2 text-gray-400">
                                        ...
                                    </span>
                                );
                            }

                            return (
                                <Button
                                    key={pageNum}
                                    variant="outline"
                                    size="sm"
                                    onClick={() => onPageChange(Number(pageNum))}
                                    className={`h-8 w-8 p-0 rounded-md ${isActive
                                        ? "bg-primary text-primary-foreground border-primary hover:bg-primary/90"
                                        : "bg-background text-main border-primary/10 hover:bg-primary hover:text-primary-foreground"
                                        }`}
                                >
                                    {pageNum}
                                </Button>
                            );
                        });
                    })()}

                    {/* Next */}
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
                        disabled={noData || currentPage === totalPages}
                        className="h-8 w-8 p-0"
                    >
                        <ChevronRight className="h-4 w-4" />
                    </Button>

                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onPageChange(totalPages)}
                        disabled={noData || currentPage === totalPages}
                        className="h-8 w-8 p-0"
                    >
                        <ChevronsRight className="h-4 w-4" />
                    </Button>

                </div>
            </div>
        </div>
    );
};
