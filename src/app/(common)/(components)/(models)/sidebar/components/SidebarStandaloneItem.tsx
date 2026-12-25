"use client";

import React from "react";
import Link from "next/link";
import { Star, LucideIcon } from "lucide-react";
import {
  Tooltip as UITooltip,
  TooltipTrigger as UITooltipTrigger,
  TooltipContent as UITooltipContent,
} from "../../tooltip";

export interface SidebarStandaloneItemProps {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  tooltipText?: string;
  isSidebarCollapsed: boolean;
  isActive: boolean;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onSelect: (id: string) => void;
  className?: string;
}

export const SidebarStandaloneItem: React.FC<SidebarStandaloneItemProps> = ({
  id,
  label,
  href,
  icon: Icon,
  tooltipText,
  isSidebarCollapsed,
  isActive,
  isFavorite,
  onToggleFavorite,
  onSelect,
  className = "",
}) => {
  return (
    <UITooltip>
      <UITooltipTrigger asChild>
        <Link
          href={href}
          className={`group w-full flex items-center ${
            isSidebarCollapsed ? "justify-center" : "gap-3"
          } px-3 py-2 rounded-lg text-sm transition-colors ${
            isActive
              ? "bg-brand-primary text-white"
              : "text-sidebar-text-inactive hover:bg-primary/20 hover:text-text-primary"
          } ${className}`}
          onClick={() => onSelect(id)}
        >
          <Icon className="h-4 w-4 shrink-0" />
          {!isSidebarCollapsed && (
            <>
              <span className="truncate">{label}</span>
              <span
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onToggleFavorite(id);
                }}
                className="ml-auto p-1 rounded hover:bg-primary/20 cursor-pointer"
              >
                <Star
                  className={`h-3 w-3 ${
                    isFavorite
                      ? "text-yellow-500 fill-yellow-500"
                      : "text-sidebar-text-inactive opacity-0 group-hover:opacity-100 transition-opacity"
                  }`}
                />
              </span>
            </>
          )}
        </Link>
      </UITooltipTrigger>

      {isSidebarCollapsed && (
        <UITooltipContent
          side="right"
          className="bg-background text-foreground border border-border shadow-md"
        >
          {tooltipText || label}
        </UITooltipContent>
      )}
    </UITooltip>
  );
};

