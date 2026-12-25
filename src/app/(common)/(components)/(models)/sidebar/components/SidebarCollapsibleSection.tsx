"use client";

import React from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { Badge } from "../../badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../collapsible";
import {
  Tooltip as UITooltip,
  TooltipContent as UITooltipContent,
  TooltipTrigger as UITooltipTrigger,
} from "../../tooltip";
import { SidebarCollapsibleSectionProps } from "../types/sidebar-types";

export const SidebarCollapsibleSection: React.FC<
  SidebarCollapsibleSectionProps
> = ({
  id,
  title,
  icon,
  isCollapsed,
  isOpen,
  isActive,
  visible = true,
  onToggle,
  onOpenFlyout,
  sectionBadgeCount,
  hasIndicatorDot,
  children,
}) => {
  if (!visible) return null;

  const renderIcon = () => {
    if (!icon) return null;
    if (React.isValidElement(icon)) return icon;
    if (typeof icon === "function" || (typeof icon === "object" && icon !== null && "$$typeof" in icon)) {
      const IconComponent = icon as React.ComponentType<{ className?: string }>;
      return <IconComponent className="h-4 w-4" />;
    }
    return null;
  };

  // Collapsed Mode
  if (isCollapsed) {
    return (
      <UITooltip>
        <UITooltipTrigger asChild>
          <button
            type="button"
            className={`group w-full flex items-center justify-center px-3 py-2 rounded-lg text-sm transition-colors relative ${
              isActive
                ? "bg-brand-primary text-white"
                : "text-sidebar-text-inactive hover:bg-primary/20 hover:text-text-primary"
            }`}
            onClick={onOpenFlyout}
          >
            {renderIcon()}
            {hasIndicatorDot && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-brand-primary" />
            )}
          </button>
        </UITooltipTrigger>
        <UITooltipContent
          side="right"
          className="bg-background text-foreground border border-border shadow-md"
        >
          {title}
        </UITooltipContent>
      </UITooltip>
    );
  }

  // Expanded Mode
  return (
    <Collapsible open={isOpen} onOpenChange={onToggle}>
      <CollapsibleTrigger asChild>
        <div
          className={`group w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-200 cursor-pointer ${
            !isOpen && isActive
              ? "bg-brand-primary text-white"
              : "text-sidebar-text-inactive hover:bg-primary/20 hover:text-text-primary"
          }`}
        >
          {renderIcon()}
          <span>{title}</span>
          <span className="ml-auto" />

          {typeof sectionBadgeCount === "number" && sectionBadgeCount > 0 && (
            <Badge
              variant="secondary"
              className={`ml-auto h-5 min-w-5 flex items-center justify-center px-1.5 text-xs ${
                !isOpen && isActive
                  ? "bg-white text-brand-primary"
                  : "bg-brand-primary text-white"
              }`}
            >
              {sectionBadgeCount}
            </Badge>
          )}

          {isOpen ? (
            <ChevronDown className="h-4 w-4 transition-transform duration-200" />
          ) : (
            <ChevronRight className="h-4 w-4 transition-transform duration-200" />
          )}
        </div>
      </CollapsibleTrigger>

      <CollapsibleContent className="space-y-1 ml-4">
        {children}
      </CollapsibleContent>
    </Collapsible>
  );
};

