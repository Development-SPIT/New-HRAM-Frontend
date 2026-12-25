"use client";
import React, { useState, useEffect } from "react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/app/(common)/(components)/(models)/dialog";
import { Badge } from "@/app/(common)/(components)/(models)/badge";
import { Clock, Mail, User, Tag } from "lucide-react";
import { Button } from "@/app/(common)/(components)/(models)/button";
import { getSingleSupportTicket } from "../Api/supportApi";

interface Props {
  open: boolean;
  setOpen: (v: boolean) => void;
  ticketId: string | null;
  setShowTicketHistoryModal: (v: boolean) => void;
}

export default function SupportTicketDetailDialog({
  open,
  setOpen,
  ticketId,
  setShowTicketHistoryModal,
}: Props) {
  const [ticket, setTicket] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open && ticketId) {
      setLoading(true);
      setError(null);
      setTicket(null);

      getSingleSupportTicket(ticketId)
        .then((res) => setTicket(res.data))
        .catch((err) => setError(err.message || "Failed to load ticket"))
        .finally(() => setLoading(false));
    }
  }, [open, ticketId]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "open":
        return "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400";
      case "in_progress":
        return "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400";
      case "resolved":
        return "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400";
      case "closed":
        return "bg-gray-100 dark:bg-gray-700/50 text-gray-700 dark:text-gray-300";
      default:
        return "bg-gray-100 dark:bg-gray-700/50 text-gray-700 dark:text-gray-300";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case "low":
        return "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400";
      case "medium":
        return "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400";
      case "high":
        return "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400";
      case "urgent":
        return "bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-400";
      default:
        return "bg-gray-100 dark:bg-gray-700/50 text-gray-700 dark:text-gray-300";
    }
  };

  // The API may return the database's single attachment column as a string,
  // while older responses return an array. Normalize both shapes for rendering.
const attachments: string[] = (() => {
  const raw = ticket?.attachments;

  if (Array.isArray(raw)) {
    return raw.filter(
      (item): item is string => typeof item === "string"
    );
  }

  if (typeof raw === "string" && raw.trim()) {
    // Handle JSON-encoded values such as:
    // or a JSON string containing the path.
    try {
      const parsed = JSON.parse(raw);

      if (typeof parsed === "string") {
        return [parsed];
      }

      if (Array.isArray(parsed)) {
        return parsed.filter(
          (item): item is string => typeof item === "string"
        );
      }
    } catch {
      // The value is a regular path, not valid JSON.
    }

    return [raw];
  }

  return [];
})();

const getAttachmentUrl = (filePath: string) => {
  let path = filePath.trim().replace(/\\/g, "/");

  // Remove JSON-style wrappers and surrounding quotes.
  path = path.replace(/^[{["'\s]+|[}"'\]\s]+$/g, "");

  // Remove duplicate leading slashes and normalize repeated path separators.
  path = path.replace(/^\/+/, "").replace(/\/+/g, "/");

  // Prevent an unexpected absolute URL from being appended to the API URL.
  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  const baseUrl = process.env.NEXT_PUBLIC_HRMS_API_URL?.replace(/\/+$/, "");

  return `${baseUrl}/${path}`;
};
  return (

    
    <Dialog open={open} onOpenChange={setOpen}>
  <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
    {/* Header */}
    <DialogHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3">
        <DialogTitle className="text-lg font-semibold">
          {ticket ? `${ticket.supportTicketId} - Ticket Details` : "Ticket Details"}
        </DialogTitle>

        {/* Render status & priority only if ticket is loaded */}
        {ticket && (
          <>
            <Badge className={getStatusColor(ticket.status)}>
              {ticket.status === "in_progress" ? "In Progress" : ticket.status}
            </Badge>
            <Badge className={getPriorityColor(ticket.priority)}>
              Priority: {ticket.priority}
            </Badge>
          </>
        )}
      </div>
    </DialogHeader>

    {/* Loading or Error */}
    {loading && (
      <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">Loading ticket details...</p>
    )}
    {error && (
      <p className="text-sm text-red-500 mt-4">{error}</p>
    )}

    {/* Ticket Info */}
    {ticket && (
      <>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 border rounded-lg mt-4 bg-gray-50 dark:bg-gray-900/40">
          <div className="flex items-center gap-2 text-sm font-medium text-text-primary">
            <User className="h-4 w-4 text-gray-500 dark:text-gray-400" />
            {ticket.name}
          </div>

          <div className="flex items-center gap-2 text-sm font-medium text-text-primary">
            <Mail className="h-4 w-4 text-gray-500 dark:text-gray-400" />
            {ticket.email}
          </div>

          <div className="flex items-center gap-2 text-sm font-medium text-text-primary">
            <Tag className="h-4 w-4 text-gray-500 dark:text-gray-400" />
            {ticket.category}
          </div>

          <div className="flex items-center gap-2 text-sm font-medium text-text-primary">
            <Clock className="h-4 w-4 text-gray-500 dark:text-gray-400" />
            Created: {new Date(ticket.createdAt).toLocaleString()}
          </div>
        </div>

        {/* Support Ticket ID */}

        {/* Subject */}
        <div className="mt-4">
          <h4 className="font-semibold text-text-primary mb-1">Subject</h4>
          <p className="text-sm text-text-secondary">{ticket.subject}</p>
        </div>

        {/* Description */}
        <div className="mt-4">
          <h4 className="font-semibold text-text-primary mb-1">Description</h4>
          <p className="text-sm text-text-secondary whitespace-pre-wrap">
            {ticket.description}
          </p>
        </div>
      </>
    )}
{/* Attachments */}
{attachments.length > 0 && (
  <div className="mt-4">
    <h4 className="font-semibold text-text-primary mb-1">
      Attachments
    </h4>

    <ul className="list-disc list-inside space-y-1">
      {attachments.map((filePath, idx) => {
        const attachmentUrl = getAttachmentUrl(filePath);
        const fileName = attachmentUrl.split("/").pop()?.split("?")[0];

        return (
          <li key={`${filePath}-${idx}`}>
            <a
              href={attachmentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              {fileName || `Attachment ${idx + 1}`}
            </a>
          </li>
        );
      })}
    </ul>
  </div>
)}


    {/* Footer */}
    <div className="flex justify-end pt-4 border-t mt-6">
      <Button
        variant="default"
        size="sm"
        className="bg-brand-primary hover:bg-brand-primary-hover text-white"
        onClick={() => {
          setOpen(false);
          setShowTicketHistoryModal(true);
        }}
      >
        Back to Tickets
      </Button>
    </div>
  </DialogContent>
</Dialog>



  );
}
