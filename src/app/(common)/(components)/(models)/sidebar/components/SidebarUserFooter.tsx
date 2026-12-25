import { actionEnums, hasActionPermission } from "@/app/utils/permissionUtils";
import { CancelActionButton } from "@/app/(common)/(components)/(models)/buttons";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/app/(common)/(components)/(models)/alert-dialog";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/app/(common)/(components)/(models)/avatar";
import { Button } from "@/app/(common)/(components)/(models)/button";
import {
  Tooltip as UITooltip,
  TooltipContent as UITooltipContent,
  TooltipTrigger as UITooltipTrigger,
} from "@/app/(common)/(components)/(models)/tooltip";
import { NotificationPanel } from "@/app/(common)/(components)/(models)/notifications/Notifications";
import { Bell, LogOut } from "lucide-react";
import React from "react";

interface SidebarUserFooterProps {
  isSidebarCollapsed: boolean;
  APP_VERSION: string;
  unreadCount: number;
  showNotifications: boolean;
  setShowNotifications: (open: boolean) => void;
  hasAnyViewAccess: (module: string, submodules: string[]) => boolean;
  onOpenUserProfile: () => void;
  effectiveFirstName: string;
  effectiveLastName: string;
  effectiveProfileImage: string | null;
  userName: string;
  roleName: string;
  getInitials: (first?: string | null, last?: string | null) => string;
  handleLogoutClick: () => void;
  showLogoutConfirm: boolean;
  setShowLogoutConfirm: (open: boolean) => void;
  handleLogoutCancel: () => void;
  handleLogoutConfirm: () => void;
}

export const SidebarUserFooter: React.FC<SidebarUserFooterProps> = ({
  isSidebarCollapsed,
  APP_VERSION,
  unreadCount,
  showNotifications,
  setShowNotifications,
  hasAnyViewAccess,
  onOpenUserProfile,
  effectiveFirstName,
  effectiveLastName,
  effectiveProfileImage,
  userName,
  roleName,
  getInitials,
  handleLogoutClick,
  showLogoutConfirm,
  setShowLogoutConfirm,
  handleLogoutCancel,
  handleLogoutConfirm,
}) => {
  return (
    <>
      {/* Notification Bell & Version Badge */}
      <div className="relative px-2 pb-3 border-t border-border-divider">
        <div className="absolute left-2 -top-0">
          <span
            className={`rounded bg-primary/70 text-white ${isSidebarCollapsed
              ? "text-[8px] px-1 py-[1px]"
              : "text-[10px] px-2 py-[2px]"
              }`}
          >
            V{APP_VERSION}
          </span>
        </div>

        <NotificationPanel
          open={showNotifications}
          onOpenChange={setShowNotifications}
        />
      </div>

      {/* User Section */}
      <div className="px-2 pb-4 mt-1">
        {!isSidebarCollapsed ? (
          <>
            <div
              className={`flex items-center gap-3 mb-3 p-2 rounded-lg transition-colors duration-200 ${(hasAnyViewAccess("User Profile Setting", ["Profile"]) || ["Self Password Reset", "Theme", "Sidebar Preferences"].some((sub) => hasActionPermission("User Profile Setting", sub, actionEnums.EDIT)))
                ? "hover:bg-sidebar-accent/10 cursor-pointer"
                : ""
                }`}
              onClick={onOpenUserProfile}
            >
              <Avatar className="w-8 h-8 flex-shrink-0">
                <AvatarImage
                  src={
                    effectiveProfileImage
                      ? effectiveProfileImage.startsWith("http") ||
                        effectiveProfileImage.startsWith("data:")
                        ? effectiveProfileImage
                        : `${process.env.NEXT_PUBLIC_API_URL}${effectiveProfileImage}`
                      : undefined
                  }
                  alt={userName}
                />
                <AvatarFallback className="text-xs font-medium bg-brand-primary text-white">
                  {getInitials(effectiveFirstName, effectiveLastName)}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-sidebar-text-active truncate">
                  {userName}
                </p>
                <p className="text-xs text-sidebar-text-inactive truncate">
                  {roleName}
                </p>
              </div>

              {/* Bell — right of username */}
              <div
                className="relative cursor-pointer p-2 rounded-lg hover:bg-brand-hover transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowNotifications(true);
                }}
              >
                <Bell className="w-6 h-6" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[14px] h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1">
                    {unreadCount}
                  </span>
                )}
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              className="w-full text-sidebar-text-inactive border-border-divider hover:bg-primary-hover hover:text-white"
              onClick={handleLogoutClick}
            >
              Logout
            </Button>
          </>
        ) : (
          /* Collapsed User Section */
          <UITooltip>
            <UITooltipTrigger asChild>
              <div className="flex flex-col items-center gap-2">
                <div
                  className={`w-10 h-10 bg-brand-primary rounded-full flex items-center justify-center transition-all ${(hasAnyViewAccess("User Profile Setting", ["Profile"]) || ["Self Password Reset", "Theme", "Sidebar Preferences"].some((sub) => hasActionPermission("User Profile Setting", sub, actionEnums.EDIT)))
                    ? "cursor-pointer hover:ring-2 hover:ring-brand-primary/50"
                    : ""
                    }`}
                  onClick={onOpenUserProfile}
                >
                  <span className="text-xs font-medium text-white">
                    {getInitials(effectiveFirstName, effectiveLastName)}
                  </span>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowNotifications(true);
                  }}
                  className="relative flex items-center justify-center w-10 h-10 rounded-lg hover:bg-brand-hover transition-colors cursor-pointer"
                >
                  <Bell className="w-5 h-5 text-sidebar-text-inactive" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-0.5">
                      {unreadCount}
                    </span>
                  )}
                </button>

                <Button
                  variant="outline"
                  size="sm"
                  className="w-10 h-10 p-0 text-sidebar-text-inactive border-border-divider hover:bg-primary-hover"
                  onClick={handleLogoutClick}
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            </UITooltipTrigger>
            <UITooltipContent
              side="right"
              className="bg-background text-foreground border border-border shadow-md"
            >
              <div>
                <p className="font-medium">{userName}</p>
                <p className="text-xs text-muted-foreground">{roleName}</p>
              </div>
            </UITooltipContent>
          </UITooltip>
        )}

        {/* Confirm Logout Dialog */}
        <AlertDialog
          open={showLogoutConfirm}
          onOpenChange={setShowLogoutConfirm}
        >
          <AlertDialogContent onEscapeKeyDown={(e) => e.preventDefault()}>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirm Logout</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to logout? You will be redirected to the
                login page.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <CancelActionButton dialogCancel onClick={handleLogoutCancel}>
                {null}
                Cancel
              </CancelActionButton>
              <AlertDialogAction onClick={handleLogoutConfirm}>
                Logout
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </>
  );
};

