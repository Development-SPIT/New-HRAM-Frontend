"use client";

import React from "react";
import Link from "next/link";
import { Star } from "lucide-react";
import { Badge } from "../../badge";

export interface SidebarMenuItemProps {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }> | React.ReactNode;
  href: string;
  isActive: boolean;
  isFavorite: boolean;
  hideFavorite?: boolean;
  badgeCount?: number;
  onFavoriteToggle: () => void;
  onNavigate?: () => void;
}

export const SidebarMenuItem: React.FC<SidebarMenuItemProps> = ({
  id,
  label,
  icon,
  href,
  isActive,
  isFavorite,
  hideFavorite = false,
  badgeCount,
  onFavoriteToggle,
  onNavigate,
}) => {
  const renderIcon = () => {
    if (!icon) return null;
    if (React.isValidElement(icon)) return icon;
    if (typeof icon === "function" || (typeof icon === "object" && icon !== null && "$$typeof" in icon)) {
      const IconComponent = icon as React.ComponentType<{ className?: string }>;
      return <IconComponent className="h-4 w-4" />;
    }
    return null;
  };

  return (
    <div className="flex items-center gap-1">
      <Link
        href={href}
        className={`group flex-1 flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
          isActive
            ? "bg-brand-primary text-white"
            : "text-sidebar-text-inactive hover:bg-primary/20 hover:text-text-primary"
        }`}
        onClick={onNavigate}
      >
        <div className="flex items-center gap-3">
          {renderIcon()}
          <span>{label}</span>

          {typeof badgeCount === "number" && badgeCount > 0 && (
            <Badge
              variant="secondary"
              className={`ml-auto h-5 min-w-5 flex items-center justify-center px-1.5 text-xs ${
                isActive
                  ? "bg-white text-brand-primary"
                  : "bg-brand-primary text-white"
              }`}
            >
              {badgeCount}
            </Badge>
          )}
        </div>

        {!hideFavorite && <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onFavoriteToggle();
          }}
          className="p-1 rounded hover:bg-primary/20 cursor-pointer transition-colors"
          title={isFavorite ? "Remove from favorites" : "Add to favorites"}
        >
          <Star
            className={`h-3 w-3 ${
              isFavorite
                ? "text-yellow-500 fill-yellow-500"
                : "text-sidebar-text-inactive opacity-0 group-hover:opacity-100 transition-opacity"
            }`}
          />
        </button>}
      </Link>
    </div>
  );
};

