"use client";

import { ClearFiltersButton } from "@/app/(common)/(components)/(models)/buttons";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/app/(common)/(components)/(models)/dialog";
import { Button } from "@/app/(common)/(components)/(models)/button";
import { Badge } from "@/app/(common)/(components)/(models)/badge";
import { Clock, FileText } from "lucide-react";
import { Pagination } from "@/app/(common)/(components)/(models)/pagination";
import { RefreshCcw } from "lucide-react";
import { ShadCNSelect } from "@/app/(common)/(components)/(models)/dropdowns";

type TicketStatusFilter = "all" | "open" | "in_progress" | "resolved" | "closed";
type TicketDateFilter =
  | "all"
  | "today"
  | "yesterday"
  | "last7days"
  | "thisweek"
  | "thismonth";

interface SupportTicketHistoryDialogProps {
  open: boolean;
  setOpen: (v: boolean) => void;

  supportTickets: any[];
  totalTickets: number;

  statusFilter: TicketStatusFilter;
  setStatusFilter: (v: TicketStatusFilter) => void;

  ticketFilter: TicketDateFilter;
  setTicketFilter: (v: TicketDateFilter) => void;
  ticketsPerPage: number
  setTicketsPerPage: (v: number) => void;

  currentTicketPage: number;
  setCurrentTicketPage: (v: number) => void;

  isTicketToday: (date: string) => boolean;
  getStatusColor: (status: string) => string;
  getPriorityColor: (priority: string) => string;
  setSelectedTicket: (ticket: any) => void;
  setTicketDetailOpen: (v: boolean) => void;
  loading?: boolean;
  onRefresh: () => void;
}

export default function SupportTicketHistoryDialog({
  open,
  setOpen,
  supportTickets,
  statusFilter,
  setStatusFilter,
  ticketFilter,
  setTicketFilter,
  currentTicketPage,
  setCurrentTicketPage,
  isTicketToday,
  getStatusColor,
  getPriorityColor,
  setSelectedTicket,
  setTicketDetailOpen,
  ticketsPerPage,
  setTicketsPerPage,
  totalTickets,
  loading = false,
  onRefresh,
}: SupportTicketHistoryDialogProps) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  let filteredTickets = supportTickets;

  if (ticketFilter !== "all") {
    filteredTickets = filteredTickets.filter((ticket) => {
      const ticketDate = new Date(ticket.createdAt);
      const ticketDateOnly = new Date(
        ticketDate.getFullYear(),
        ticketDate.getMonth(),
        ticketDate.getDate()
      );

      switch (ticketFilter) {
        case "today":
          return ticketDateOnly.getTime() === today.getTime();
        case "yesterday":
          const yesterday = new Date(today);
          yesterday.setDate(yesterday.getDate() - 1);
          return ticketDateOnly.getTime() === yesterday.getTime();
        case "last7days":
          const last7Days = new Date(today);
          last7Days.setDate(last7Days.getDate() - 7);
          return ticketDateOnly >= last7Days && ticketDateOnly <= today;
        case "thisweek":
          const startOfWeek = new Date(today);
          const day = startOfWeek.getDay();
          const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1);
          startOfWeek.setDate(diff);
          return ticketDateOnly >= startOfWeek && ticketDateOnly <= today;
        case "thismonth":
          return (
            ticketDate.getMonth() === now.getMonth() &&
            ticketDate.getFullYear() === now.getFullYear()
          );
        default:
          return true;
      }
    });
  }

  if (statusFilter !== "all") {
    filteredTickets = filteredTickets.filter(
      (ticket) => ticket.status === statusFilter
    );
  }

  const totalPages = Math.ceil(totalTickets / ticketsPerPage);

  // Backend already paginated — DO NOT slice
  const currentTickets = filteredTickets;

  const start = (currentTicketPage - 1) * ticketsPerPage + 1;
  const end = Math.min(start + currentTickets.length - 1, totalTickets);

  const formatDate = (dateString: string) => {
    if (!dateString) return "-";
    const date = new Date(dateString);

    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();

    return `${day}/${month}/${year}`;
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-6xl  max-w-9xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>My Support Tickets</DialogTitle>
          <DialogDescription>View and track all your support requests</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-center gap-3 flex-wrap md:flex-nowrap">
            <ShadCNSelect
              value={
                statusFilter && statusFilter !== "all"
                  ? {
                    value: statusFilter, label: {
                      "open": "Open",
                      "in_progress": "In Progress",
                      "resolved": "Resolved",
                      "closed": "Closed",
                    }[statusFilter] || statusFilter
                  }
                  : null
              }
              onChange={(option: any) => setStatusFilter(option?.value || "all")}
              options={[
                { value: "open", label: "Open" },
                { value: "in_progress", label: "In Progress" },
                { value: "resolved", label: "Resolved" },
                { value: "closed", label: "Closed" },
              ]}
              placeholder="All Status"
              multi={false}
              showClearOption
              className="w-[150px]"
            />

            <ShadCNSelect
              value={
                ticketFilter && ticketFilter !== "all"
                  ? {
                    value: ticketFilter, label: {
                      "today": "Today",
                      "yesterday": "Yesterday",
                      "last7days": "Last 7 Days",
                      "thisweek": "This Week",
                      "thismonth": "This Month",
                    }[ticketFilter] || ticketFilter
                  }
                  : null
              }
              onChange={(option: any) => setTicketFilter(option?.value || "all")}
              options={[
                { value: "today", label: "Today" },
                { value: "yesterday", label: "Yesterday" },
                { value: "last7days", label: "Last 7 Days" },
                { value: "thisweek", label: "This Week" },
                { value: "thismonth", label: "This Month" },
              ]}
              placeholder="All Tickets"
              multi={false}
              showClearOption
              className="w-[150px]"
            />

            <Button
              onClick={onRefresh}
              disabled={loading}
              className="h-10 flex items-center gap-2 whitespace-nowrap bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              <RefreshCcw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              {loading ? "Refreshing..." : "Refresh"}
            </Button>

            {(statusFilter !== "all" || ticketFilter !== "all") && (
              <ClearFiltersButton className="whitespace-nowrap" onClick={() => {
                  setStatusFilter("all");
                  setTicketFilter("all");
                  setCurrentTicketPage(1);
                }} />
            )}
          </div>

          <div className="space-y-4 min-h-[600px] flex flex-col">
            {(() => {
              // Filter tickets based on selected period
              const now = new Date();
              const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

              let filteredTickets = supportTickets;

              // Filter by date
              if (ticketFilter !== "all") {
                filteredTickets = filteredTickets.filter((ticket) => {
                  const ticketDate = new Date(ticket.createdAt);
                  const ticketDateOnly = new Date(ticketDate.getFullYear(), ticketDate.getMonth(), ticketDate.getDate());

                  switch (ticketFilter) {
                    case "today":
                      return ticketDateOnly.getTime() === today.getTime();

                    case "yesterday":
                      const yesterday = new Date(today);
                      yesterday.setDate(yesterday.getDate() - 1);
                      return ticketDateOnly.getTime() === yesterday.getTime();

                    case "last7days":
                      const last7Days = new Date(today);
                      last7Days.setDate(last7Days.getDate() - 7);
                      return ticketDateOnly >= last7Days && ticketDateOnly <= today;

                    case "thisweek":
                      const startOfWeek = new Date(today);
                      const day = startOfWeek.getDay();
                      const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1); // Adjust for Sunday
                      startOfWeek.setDate(diff);
                      return ticketDateOnly >= startOfWeek && ticketDateOnly <= today;

                    case "thismonth":
                      return ticketDate.getMonth() === now.getMonth() &&
                        ticketDate.getFullYear() === now.getFullYear();

                    default:
                      return true;
                  }
                });
              }

              if (statusFilter !== "all") {
                filteredTickets = filteredTickets.filter((ticket) => ticket.status === statusFilter);
              }

              return (
                <>
                  <div className="flex-1">
                    {filteredTickets.map((ticket) => {
                      const isTodayTicket = isTicketToday(ticket.createdAt);
                      const description = ticket.description || "-";
                      const truncatedDescription =
                        description.length > 50
                          ? `${description.slice(0, 50)}...`
                          : description;
                      return (
                        <div
                          key={ticket.ticketId || ticket.supportTicketId || ticket.id}
                          className="p-4 border border-border rounded-lg hover:border-brand-primary transition-colors cursor-pointer mb-4"
                        >
                          <div className="max-xl:flex-wrap max-xl:gap-2 flex items-start justify-between mb-2">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1 flex-wrap">
                                <span
                                  className="text-sm font-medium text-brand-primary cursor-pointer hover:underline"
                                  onClick={() => {
                                    setSelectedTicket(ticket);
                                    setTicketDetailOpen(true);
                                    setOpen(false);
                                  }}
                                >
                                  {ticket.supportTicketId}
                                </span>

                                <Badge variant="outline" className={getStatusColor(ticket.status)}>
                                  {ticket.status === "in_progress" ? "In Progress" : ticket.status}
                                </Badge>
                                {isTodayTicket ? (
                                  <Badge className="bg-green-500 hover:bg-green-600 text-white">
                                    Today's Ticket
                                  </Badge>
                                ) : (
                                  <></>
                                )}
                              </div>
                              <h4 className="font-medium text-text-primary">{ticket.subject}</h4>
                              <p className="mt-1 text-xs text-text-tertiary">
                                <span className="font-medium">Category:</span> {ticket.category || "-"}
                              </p>
                              <p
                                className="mt-1 text-sm text-text-secondary whitespace-pre-wrap"
                                title={description}
                              >
                                <span className="font-medium">Description:</span>{" "}
                                {truncatedDescription}
                              </p>
                            </div>
                            <Badge variant="outline" className={getPriorityColor(ticket.priority)}>
                              {ticket.priority}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 text-xs text-text-tertiary">
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              Created: {formatDate(ticket.createdAt)}
                            </span>
                            <span>Updated: {formatDate(ticket.updatedAt)}</span>
                          </div>
                        </div>
                      );
                    })}

                    {filteredTickets.length === 0 && (
                      <div className="text-center py-8 text-text-tertiary">
                        <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                        <p>No results found</p>
                      </div>
                    )}
                  </div>

                  {totalTickets > 0 && (
                    <div className="pt-4 border-t border-border mt-auto">
                      <Pagination
                        currentPage={currentTicketPage}
                        totalPages={Math.ceil(totalTickets / ticketsPerPage)}
                        totalItems={totalTickets}
                        itemsPerPage={ticketsPerPage}
                        onPageChange={setCurrentTicketPage}
                        onItemsPerPageChange={(v) => {
                          // reset to page 1 when limit changes
                          // you must trigger API refetch in parent
                          setTicketsPerPage(Number(v));
                          setCurrentTicketPage(1);
                        }}
                        rowsPerPageOptions={[5, 10, 20, 50]}
                      />

                    </div>
                  )}

                </>
              );
            })()}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
