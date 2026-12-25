"use client";

import { ChevronDown, ChevronRight, Heart, Star } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React from "react";
import { SETTINGS_ORGANIZATIONAL_ITEMS } from "../constants/sidebar-menu-data";

interface SidebarSubmenuFlyoutProps {
  isSidebarCollapsed: boolean;
  openSubmenuPanel: string | null;
  submenuPanelPosition: { top: number } | null;
  handleCloseSubmenuPanel: () => void;
  expandedSections: Record<string, boolean>;
  toggleExpand: (menuId: string) => void;
  activeSection: string;
  setActiveSection: (section: string) => void;
  hasAnyViewAccess: (module: string, submodules: string[]) => boolean;
  hasModulePermission: (module: string) => boolean;
  getOrganizationSettingsHref: () => string;
  favorites: string[];
  toggleFavorite: (itemId: string | number, itemName?: string) => Promise<void>;
  favoriteMenuItems: any[];
  resolveIcon: (
    icon: any,
    className?: string,
    name?: string,
  ) => React.ReactNode;
}

export const SidebarSubmenuFlyout: React.FC<SidebarSubmenuFlyoutProps> = ({
  isSidebarCollapsed,
  openSubmenuPanel,
  submenuPanelPosition,
  handleCloseSubmenuPanel,
  expandedSections,
  toggleExpand,
  activeSection,
  setActiveSection,
  hasAnyViewAccess,
  hasModulePermission,
  getOrganizationSettingsHref,
  favorites,
  toggleFavorite,
  favoriteMenuItems,
  resolveIcon,
}) => {
  const router = useRouter();

  if (!isSidebarCollapsed || !openSubmenuPanel || !submenuPanelPosition) {
    return null;
  }

  const renderBackdropAndPanel = (
    title: string,
    children: React.ReactNode,
    customWidth: string = "w-64",
    titleIcon?: React.ReactNode,
  ) => (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.15 }}
        className="fixed inset-0 z-40"
        onClick={handleCloseSubmenuPanel}
      />
      <motion.div
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -10 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className={`fixed left-16 z-50 ${customWidth} flex flex-col bg-white dark:bg-card border border-border-divider rounded-lg shadow-xl overflow-hidden`}
        style={{
          top: `${submenuPanelPosition.top}px`,
          maxHeight: `calc(100vh - ${submenuPanelPosition.top + 16}px)`,
        }}
      >
        <div className="py-2 flex flex-col min-h-0 flex-1">
          <div className="px-4 py-2 border-b border-border-divider shrink-0 flex items-center gap-2">
            {titleIcon}
            <h3 className="font-medium text-sidebar-text-active">{title}</h3>
          </div>
          <div className="py-2 flex-1 min-h-0 overflow-y-auto overscroll-contain space-y-1">
            {children}
          </div>
        </div>
      </motion.div>
    </>
  );

  return (
    <AnimatePresence mode="wait">
      {/* 1. Settings Panel */}
      {openSubmenuPanel === "settings" && (
        <React.Fragment key="flyout-settings">
          {renderBackdropAndPanel(
            "Settings",
            [
              {
                title: "Organizational",
                key: "settings-organizational",
                items: SETTINGS_ORGANIZATIONAL_ITEMS.map((item) => ({
                  ...item,
                  icon: React.createElement(item.icon, {
                    className: "h-4 w-4",
                  }),
                  href:
                    item.key === "organization"
                      ? getOrganizationSettingsHref()
                      : item.href || item.defaultHref || "",
                })),
              },
            ].map((section) => (
              <div key={section.key} className="px-2">
                <button
                  onClick={() => toggleExpand(section.key)}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium text-sidebar-text-inactive transition-colors hover:bg-primary/20 hover:text-text-primary"
                >
                  <span>{section.title}</span>
                  {expandedSections[section.key] ? (
                    <ChevronDown className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5" />
                  )}
                </button>

                {expandedSections[section.key] && (
                  <div className="ml-4 mt-1 space-y-1">
                    {section.items
                      .filter((item: any) =>
                        item.key === "organization"
                          ? hasModulePermission(item.module)
                          : hasAnyViewAccess(item.module, [item.submodule]),
                      )
                      .map((item: any) => (
                        <div key={item.key} className="px-2 py-1">
                          <div className="flex items-center rounded-lg hover:bg-primary/20">
                            <button
                              onClick={() => {
                                setActiveSection(item.key);
                                handleCloseSubmenuPanel();
                                router.push(item.href);
                              }}
                              className={`flex min-w-0 flex-1 items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                                activeSection === item.key
                                  ? "bg-brand-primary text-white"
                                  : "text-sidebar-text-inactive hover:text-text-primary"
                              }`}
                            >
                              {item.icon}
                              <span>{item.label}</span>
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            )),
          )}
        </React.Fragment>
      )}
      {/* 2. Favorites Panel */}
      {favoriteMenuItems.length > 0 && openSubmenuPanel === "favorites" && (
        <React.Fragment key="flyout-favorites">
          {renderBackdropAndPanel(
            `Favorites (${favoriteMenuItems.length})`,
            favoriteMenuItems.map((item) => (
              <div key={item.id} className="px-2">
                <Link
                  href={item.href || "#"}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                    activeSection === item.id
                      ? "bg-brand-primary text-white"
                      : "text-sidebar-text-inactive hover:bg-primary/20 hover:text-text-primary"
                  }`}
                  onClick={() => {
                    setActiveSection(item.id);
                    handleCloseSubmenuPanel();
                  }}
                >
                  <div className="flex items-center gap-3 truncate min-w-0">
                    {resolveIcon(
                      item.icon,
                      "h-4 w-4 shrink-0",
                      item.iconName || item.name,
                    )}
                    <span className="truncate">{item.name}</span>
                  </div>
                  <span
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleFavorite(item.id);
                    }}
                    className="p-1 rounded hover:bg-primary/20 cursor-pointer shrink-0"
                  >
                    <Star
                      className={`h-3 w-3 ${
                        favorites.includes(item.id)
                          ? "text-yellow-500 fill-yellow-500"
                          : "text-sidebar-text-inactive"
                      }`}
                    />
                  </span>
                </Link>
              </div>
            )),
            "w-64",
            <Heart className="h-4 w-4 text-brand-primary" />,
          )}
        </React.Fragment>
      )}
    </AnimatePresence>
  );
};
