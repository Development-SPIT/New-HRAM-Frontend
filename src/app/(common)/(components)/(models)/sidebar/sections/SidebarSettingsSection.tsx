import React from "react";
import {
  Building,
  ChevronDown,
  ChevronRight,
  Settings,
} from "lucide-react";
import { actionEnums } from "@/app/utils/permissionUtils";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../collapsible";
import { SidebarCollapsibleSection } from "../components/SidebarCollapsibleSection";
import { SidebarMenuItem } from "../components/SidebarMenuItem";
import { SETTINGS_ORGANIZATIONAL_ITEMS } from "../constants/sidebar-menu-data";

interface SidebarSettingsSectionProps {
  isSidebarCollapsed: boolean;
  expandedSections: Record<string, boolean>;
  toggleSection: (key: string, value?: boolean) => void;
  isSettingsActive: boolean;
  isOrganizationalActive: boolean;
  activeSection: string;
  canViewSettings: boolean;
  hasModulePermission: (module: string) => boolean;
  hasActionPermission: (
    module: string,
    submodule: string,
    action: any,
  ) => boolean;
  getOrganizationSettingsHref: () => string;
  favorites: string[];
  toggleFavorite: (itemId: string | number, itemName?: string) => Promise<void>;
  setActiveSection: (section: string) => void;
  handleOpenSubmenuPanel: (key: string, event: React.MouseEvent<HTMLElement>) => void;
}

export const SidebarSettingsSection: React.FC<SidebarSettingsSectionProps> = ({
  isSidebarCollapsed,
  expandedSections,
  toggleSection,
  isSettingsActive,
  isOrganizationalActive,
  activeSection,
  canViewSettings,
  hasModulePermission,
  hasActionPermission,
  getOrganizationSettingsHref,
  favorites,
  toggleFavorite,
  setActiveSection,
  handleOpenSubmenuPanel,
}) => {
  if (!canViewSettings) return null;

  const organizationalItems = SETTINGS_ORGANIZATIONAL_ITEMS.map((item) => ({
    ...item,
    href:
      item.key === "organization"
        ? getOrganizationSettingsHref()
        : item.href || item.defaultHref || "",
  })).filter((item) => {
    return item.key === "organization"
      ? hasModulePermission(item.module)
      : hasActionPermission(item.module, item.submodule, actionEnums.VIEW);
  });

  return (
    <SidebarCollapsibleSection
      id="settings"
      title="Settings"
      icon={Settings}
      isCollapsed={isSidebarCollapsed}
      isOpen={!!expandedSections["settings"]}
      isActive={isSettingsActive}
      onToggle={(open) => toggleSection("settings", open)}
      onOpenFlyout={(e) => handleOpenSubmenuPanel("settings", e)}
    >
      {/* Organizational Section */}
      <Collapsible
        open={!!expandedSections["settings-organizational"]}
        onOpenChange={(open: boolean) =>
          toggleSection("settings-organizational", open)
        }
      >
        <CollapsibleTrigger asChild>
          <div
            className={`group w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
              !expandedSections["settings-organizational"] &&
              isOrganizationalActive
                ? "bg-brand-primary text-white"
                : "text-sidebar-text-inactive hover:bg-primary/20 hover:text-text-primary"
            }`}
          >
            <Building className="h-4 w-4" />
            <span>Organizational</span>
            <span className="ml-auto" />
            {expandedSections["settings-organizational"] ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </div>
        </CollapsibleTrigger>

        <CollapsibleContent className="space-y-1 ml-4">
          {organizationalItems.map((item) => (
            <SidebarMenuItem
              key={item.key}
              id={item.key}
              label={item.label}
              icon={item.icon}
              href={item.href}
              isActive={activeSection === item.key}
              isFavorite={favorites.includes(item.key)}
              hideFavorite={isSidebarCollapsed}
              onFavoriteToggle={() => toggleFavorite(item.key, item.label)}
              onNavigate={() => setActiveSection(item.key)}
            />
          ))}
        </CollapsibleContent>
      </Collapsible>
    </SidebarCollapsibleSection>
  );
};
