import React from "react";

export interface SidebarCollapsibleSectionProps {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }> | React.ReactNode;
  isCollapsed: boolean;
  isOpen: boolean;
  isActive: boolean;
  visible?: boolean;
  onToggle: (open: boolean) => void;
  onOpenFlyout: (e: React.MouseEvent<HTMLElement>) => void;
  sectionBadgeCount?: number;
  hasIndicatorDot?: boolean;
  children: React.ReactNode;
}

