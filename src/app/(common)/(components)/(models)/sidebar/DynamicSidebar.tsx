"use client";
import { handleLogout } from "@/app/(auth)/api/signIn";
import { useAuthStore } from "@/app/(auth)/store/authStore";
import * as LucideIcons from "lucide-react";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useFavoritesStore } from "@/app/store/favourites/favourites";
import { useLoginUserStore } from "@/app/store/userStore";
import {
  actionEnums,
  hasActionPermission,
  hasModulePermission,
} from "@/app/utils/permissionUtils";
import {
  ChevronsLeft,
  ChevronsRight,
  Mail,
} from "lucide-react";
import { useNotifications } from "../../../contexts/NotificationContext";
import Group1 from "../../../imports/Group";
import { Logo } from "../../Logo";
import { SidebarStandaloneItem } from "./components/SidebarStandaloneItem";
import { SidebarSubmenuFlyout } from "./components/SidebarSubmenuFlyout";
import { SidebarUserFooter } from "./components/SidebarUserFooter";
import { getStaticItems } from "./constants/sidebar-menu-data";
import { useSidebarActiveSection } from "./hooks/useSidebarActiveSection";
import { useSidebarFavorites } from "./hooks/useSidebarFavorites";
import { SidebarFavoritesSection } from "./sections/SidebarFavoritesSection";
import { SidebarSettingsSection } from "./sections/SidebarSettingsSection";

const UpdatedSidebar = ({
  isSidebarCollapsed,
  setIsSidebarCollapsed,
  isDrawerOpen = false,
}: {
  isSidebarCollapsed: boolean;
  setIsSidebarCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  /** Below the desktop breakpoint the frame is off-canvas until this is true. */
  isDrawerOpen?: boolean;
}) => {
  const { unreadCount } = useNotifications();
  const [showNotifications, setShowNotifications] = useState(false);

  const hasViewAccess = (module: string, submodule: string) =>
    hasActionPermission(module, submodule, actionEnums.VIEW);

  const hasAnyViewAccess = (module: string, submodules: string[]) =>
    submodules.some((sub) =>
      hasActionPermission(module, sub, actionEnums.VIEW),
    );

  const getOrganizationSettingsHref = () => {
    if (hasViewAccess("Organization Setting", "Profile")) {
      return "/organization-profile?tab=profile";
    }
    if (hasViewAccess("Organization Setting", "Branch")) {
      return "/organization-profile?tab=branches";
    }
    if (
      hasAnyViewAccess("Organization Setting", ["Department", "Designation"])
    ) {
      return "/organization-profile?tab=departments";
    }
    if (hasViewAccess("Organization Setting", "Subscription")) {
      return "/organization-profile?tab=subscription";
    }
    return "/organization-profile";
  };

  const canViewSettings = hasModulePermission("Organization Setting");

  // favourites
  const favorites = useFavoritesStore((state) => state.favorites);
  const loadFavoritesFromSession = useFavoritesStore(
    (state) => state.loadFromSession,
  );

  const userId = useAuthStore((s) => s.user?.system_user_id);

  useEffect(() => {
    loadFavoritesFromSession();
  }, [userId]);

  const {
    activeSection,
    setActiveSection,
    expandedSections,
    setExpandedSections,
    toggleSection,
    isOrganizationalActive,
    isSettingsActive,
  } = useSidebarActiveSection();

  // Submenu panel state for collapsed sidebar
  const [openSubmenuPanel, setOpenSubmenuPanel] = useState<string | null>(null);
  const [submenuPanelPosition, setSubmenuPanelPosition] = useState<{
    top: number;
  } | null>(null);

  const [expandedFavoritesItems, setExpandedFavoritesItems] = useState<
    Record<string, boolean>
  >({});

  const sidebarNavRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = sidebarNavRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      const isAtTop = el.scrollTop <= 0;
      const isAtBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1;

      if ((e.deltaY < 0 && isAtTop) || (e.deltaY > 0 && isAtBottom)) {
        e.preventDefault();
      }
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
    };
  }, []);

  const staticItems = useMemo(() => getStaticItems(), []);

  const {
    favorites: _favs,
    expandedFavorites,
    setExpandedFavorites,
    toggleFavorite,
    favoriteMenuItems,
  } = useSidebarFavorites({
    staticItems,
    hasAnyViewAccess,
  });

  const toggleExpand = (menuId: string) => {
    setExpandedSections((prev) => {
      if (prev[menuId]) {
        return {};
      }
      return { [menuId]: true };
    });

    setExpandedFavoritesItems((prev) => {
      if (prev[menuId]) {
        return {};
      }
      return { [menuId]: true };
    });
  };

  const handleOpenSubmenuPanel = (menuKey: any, e: any) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const viewportHeight =
      typeof window !== "undefined" ? window.innerHeight : 800;
    const safeTop = Math.max(
      12,
      Math.min(rect.top, Math.max(12, viewportHeight - 260)),
    );
    setSubmenuPanelPosition({ top: safeTop });
    setOpenSubmenuPanel(menuKey);
  };

  const handleCloseSubmenuPanel = () => {
    setOpenSubmenuPanel(null);
    setSubmenuPanelPosition(null);
  };

  // User profile
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const loginUser = useLoginUserStore((state) => state.loginUser);
  const loginUserData = loginUser;

  const user = useAuthStore((s) => s.user);
  const role = useAuthStore((s) => s.role);

  const effectiveFirstName =
    user?.first_name || loginUserData?.first_name || "";
  const effectiveLastName = user?.last_name || loginUserData?.last_name || "";
  const effectiveProfileImage =
    user?.profile_image ||
    loginUserData?.profile_image ||
    loginUserData?.avatar?.avatar ||
    null;

  const userName =
    [effectiveFirstName, effectiveLastName].filter(Boolean).join(" ").trim() ||
    user?.email ||
    loginUserData?.email ||
    "-";
  const roleName = role?.role_name ?? loginUserData?.role_name ?? "-";

  const getInitials = (firstName?: string | null, lastName?: string | null) => {
    const f = (firstName || "").trim().charAt(0);
    const l = (lastName || "").trim().charAt(0);
    const initials = (f + l).toUpperCase();
    if (initials) return initials;
    if (userName && userName !== "-")
      return userName.trim().charAt(0).toUpperCase();
    return "U";
  };

  const onOpenUserProfile = () => {
    if (
      !(hasAnyViewAccess("User Profile Setting", ["Profile"]) || ["Self Password Reset", "Theme", "Sidebar Preferences"].some((sub) => hasActionPermission("User Profile Setting", sub, actionEnums.EDIT)))
    )
      return;
    window.location.href = "/user-profile";
  };

  const handleLogoutClick = () => {
    setShowLogoutConfirm(true);
  };

  const handleLogoutConfirm = () => {
    setShowLogoutConfirm(false);
    handleLogout();
  };

  const handleLogoutCancel = () => {
    setShowLogoutConfirm(false);
  };

  const resolveIcon = (icon: any, className?: string, name?: string) => {
    const fallback = <LucideIcons.FileText className={className || "h-4 w-4"} />;
    if (!icon) return fallback;
    if (React.isValidElement(icon)) return icon;
    if (
      typeof icon === "function" ||
      (typeof icon === "object" && icon !== null && "$$typeof" in icon)
    ) {
      return React.createElement(icon, {
        className: className || "h-4 w-4",
      });
    }
    return fallback;
  };

  const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION || "0.0.1";

  return (
    <>
      {/* Sidebar Frame */}
      <div
        className={`fixed inset-y-0 left-0 z-50 bg-background border-r border-border-divider transition-all duration-300 overscroll-contain ${
          isSidebarCollapsed ? "w-20" : "w-64"
        } ${isDrawerOpen ? "" : "max-lg:-translate-x-full"}`}
      >
        <div className="flex flex-col h-full overscroll-contain">
          {/* Logo and Collapse Toggle */}
          <div className="flex items-center mt-2 h-16 px-3 border-b border-border-divider justify-between">
            {isSidebarCollapsed ? (
              <div className="w-6 h-6 flex-shrink-0">
                <Group1 />
              </div>
            ) : (
              <div className="flex items-center gap-2 min-w-0">
                <Logo />
              </div>
            )}
            <button
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              className="p-1.5 rounded-lg text-sidebar-text-inactive hover:bg-sidebar-accent/10 hover:text-sidebar-text-active transition-colors"
            >
              {isSidebarCollapsed ? (
                <ChevronsRight className="w-5 h-5" />
              ) : (
                <ChevronsLeft className="w-5 h-5" />
              )}
            </button>
          </div>

          {/* Navigation Links */}
          <nav
            ref={sidebarNavRef}
            className="flex-1 px-3 py-4 space-y-1 overflow-y-auto overscroll-contain"
          >
            {/* Favorites Section */}
            <SidebarFavoritesSection
              favoriteMenuItems={favoriteMenuItems}
              isSidebarCollapsed={isSidebarCollapsed}
              expandedFavorites={expandedFavorites}
              setExpandedFavorites={setExpandedFavorites}
              activeSection={activeSection}
              setActiveSection={setActiveSection}
              favorites={favorites}
              toggleFavorite={toggleFavorite}
              resolveIcon={resolveIcon}
              handleOpenSubmenuPanel={handleOpenSubmenuPanel}
            />

            {/* Settings */}
            <SidebarSettingsSection
              isSidebarCollapsed={isSidebarCollapsed}
              expandedSections={expandedSections}
              toggleSection={toggleSection}
              isSettingsActive={isSettingsActive}
              isOrganizationalActive={isOrganizationalActive}
              activeSection={activeSection}
              canViewSettings={canViewSettings}
              hasModulePermission={hasModulePermission}
              hasActionPermission={hasActionPermission}
              getOrganizationSettingsHref={getOrganizationSettingsHref}
              favorites={favorites}
              toggleFavorite={toggleFavorite}
              setActiveSection={setActiveSection}
              handleOpenSubmenuPanel={handleOpenSubmenuPanel}
            />

            {/* Help and Support */}
            {hasAnyViewAccess("Help & Support", [
              "Getting Started",
              "Resources",
              "Recent Updates",
              "Feedback",
              "Send Message",
              "Support Tickets",
            ]) && (
              <SidebarStandaloneItem
                id="help-support"
                label="Help and Support"
                href="/help-support"
                icon={Mail}
                isSidebarCollapsed={isSidebarCollapsed}
                isActive={activeSection === "help-support"}
                isFavorite={favorites.includes("help-support")}
                onToggleFavorite={toggleFavorite}
                onSelect={setActiveSection}
              />
            )}
          </nav>

          {/* User Profile, Notifications & Logout Footer */}
          <SidebarUserFooter
            isSidebarCollapsed={isSidebarCollapsed}
            APP_VERSION={APP_VERSION}
            unreadCount={unreadCount}
            showNotifications={showNotifications}
            setShowNotifications={setShowNotifications}
            hasAnyViewAccess={hasAnyViewAccess}
            onOpenUserProfile={onOpenUserProfile}
            effectiveFirstName={effectiveFirstName}
            effectiveLastName={effectiveLastName}
            effectiveProfileImage={effectiveProfileImage}
            userName={userName}
            roleName={roleName}
            getInitials={getInitials}
            handleLogoutClick={handleLogoutClick}
            showLogoutConfirm={showLogoutConfirm}
            setShowLogoutConfirm={setShowLogoutConfirm}
            handleLogoutCancel={handleLogoutCancel}
            handleLogoutConfirm={handleLogoutConfirm}
          />
        </div>
      </div>

      {/* Floating Submenu Panels (for collapsed sidebar) */}
      <SidebarSubmenuFlyout
        isSidebarCollapsed={isSidebarCollapsed}
        openSubmenuPanel={openSubmenuPanel}
        submenuPanelPosition={submenuPanelPosition}
        handleCloseSubmenuPanel={handleCloseSubmenuPanel}
        expandedSections={expandedSections}
        toggleExpand={toggleExpand}
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        hasAnyViewAccess={hasAnyViewAccess}
        hasModulePermission={hasModulePermission}
        getOrganizationSettingsHref={getOrganizationSettingsHref}
        favorites={favorites}
        toggleFavorite={toggleFavorite}
        favoriteMenuItems={favoriteMenuItems}
        resolveIcon={resolveIcon}
      />
    </>
  );
};

export default UpdatedSidebar;
