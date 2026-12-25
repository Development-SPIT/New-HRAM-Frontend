import React from "react";
import Link from "next/link";
import { ChevronDown, ChevronRight, Heart, Star } from "lucide-react";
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

interface SidebarFavoritesSectionProps {
  favoriteMenuItems: any[];
  isSidebarCollapsed: boolean;
  expandedFavorites: boolean;
  setExpandedFavorites: (open: boolean) => void;
  activeSection: string;
  setActiveSection: (section: string) => void;
  favorites: string[];
  toggleFavorite: (itemId: string | number, itemName?: string) => Promise<void>;
  resolveIcon: (icon: any, className?: string, name?: string) => React.ReactNode;
  handleOpenSubmenuPanel: (key: string, event: React.MouseEvent<HTMLElement>) => void;
}

export const SidebarFavoritesSection: React.FC<SidebarFavoritesSectionProps> = ({
  favoriteMenuItems,
  isSidebarCollapsed,
  expandedFavorites,
  setExpandedFavorites,
  activeSection,
  setActiveSection,
  favorites,
  toggleFavorite,
  resolveIcon,
  handleOpenSubmenuPanel,
}) => {
  if (favoriteMenuItems.length === 0) return null;

  if (isSidebarCollapsed) {
    return (
      <UITooltip>
        <UITooltipTrigger asChild>
          <button
            className="group w-full flex items-center justify-center px-3 py-2 rounded-lg text-sm transition-colors text-sidebar-text-inactive hover:bg-primary/20 hover:text-text-primary"
            onClick={(e) => handleOpenSubmenuPanel("favorites", e)}
          >
            <Heart className="h-4 w-4" />
          </button>
        </UITooltipTrigger>
        <UITooltipContent
          side="right"
          className="bg-background text-foreground border border-border shadow-md"
        >
          Favorites
        </UITooltipContent>
      </UITooltip>
    );
  }

  return (
    <div className="mb-4">
      <Collapsible
        open={expandedFavorites}
        onOpenChange={setExpandedFavorites}
      >
        <CollapsibleTrigger asChild>
          <div className="mt-1 w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-sidebar-text-inactive hover:bg-primary/20 hover:text-text-primary transition-colors cursor-pointer">
            <Heart className="h-4 w-4" />
            <span>Favorites ({favoriteMenuItems.length})</span>
            {expandedFavorites ? (
              <ChevronDown className="h-4 w-4 ml-auto" />
            ) : (
              <ChevronRight className="h-4 w-4 ml-auto" />
            )}
          </div>
        </CollapsibleTrigger>

        <CollapsibleContent className="space-y-1 ml-4 mt-1">
          {favoriteMenuItems.map((item) => (
            <div key={item.id}>
              <Link
                href={item.href || "#"}
                className={`flex w-full items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                  activeSection === item.id
                    ? "bg-brand-primary text-white"
                    : "text-sidebar-text-inactive hover:bg-primary/20 hover:text-text-primary"
                }`}
                onClick={() => setActiveSection(item.id)}
              >
                <div className="flex items-center gap-3">
                  {resolveIcon(
                    item.icon,
                    "h-4 w-4",
                    item.iconName || item.name,
                  )}
                  <span>{item.name}</span>
                </div>

                <span
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    toggleFavorite(item.id);
                  }}
                  className="p-1 rounded hover:bg-primary/20 cursor-pointer"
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
          ))}
        </CollapsibleContent>
      </Collapsible>
      <div className="h-px bg-border my-4 mx-3" />
    </div>
  );
};

