"use client";

import React, { useState } from "react";
import * as SheetPrimitive from "@radix-ui/react-dialog";
import { Bell, CheckCircle, Eye, Trash2, XIcon } from "lucide-react";
import { cn } from "@/app/(common)/utils/utils";
import {
  clearAllNotifications as clearAllNotificationsApi,
  markNotificationAsRead,
} from "@/services/subscription/subscriptionApi";
import { useNotifications } from "@/app/(common)/contexts/NotificationContext";
import { Button } from "@/app/(common)/(components)/(models)/button";
import Loader from "@/app/(common)/(components)/(models)/Loader";
import {
  NOTIFICATION_REDIRECTS,
  NotificationRedirectKey,
} from "@/app/(common)/(components)/(models)/notifications/notificationRedirectConfig";

function Sheet(props: React.ComponentProps<typeof SheetPrimitive.Root>) {
  return <SheetPrimitive.Root {...props} />;
}

function SheetOverlay({ className, ...props }: React.ComponentProps<typeof SheetPrimitive.Overlay>) {
  return (
    <SheetPrimitive.Overlay
      className={cn(
        "fixed inset-0 z-50 bg-black/50 data-[state=open]:animate-in data-[state=closed]:animate-out",
        className
      )}
      {...props}
    />
  );
}

function SheetContent({
  className,
  children,
  side = "right",
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Content> & { side?: "top" | "right" | "bottom" | "left" }) {
  return (
    <>
      <SheetOverlay />
      <SheetPrimitive.Content
        className={cn(
          "fixed z-50 flex flex-col gap-4 bg-background shadow-lg transition ease-in-out",
          side === "right" &&
          "inset-y-0 right-0 h-full w-3/4 border-l sm:max-w-sm data-[state=open]:slide-in-from-right data-[state=closed]:slide-out-to-right",
          side === "left" &&
          "inset-y-0 left-0 h-full w-3/4 border-r sm:max-w-sm data-[state=open]:slide-in-from-left data-[state=closed]:slide-out-to-left",
          side === "top" &&
          "inset-x-0 top-0 h-auto border-b data-[state=open]:slide-in-from-top data-[state=closed]:slide-out-to-top",
          side === "bottom" &&
          "inset-x-0 bottom-0 h-auto border-t data-[state=open]:slide-in-from-bottom data-[state=closed]:slide-out-to-bottom",
          className
        )}
        {...props}
      >
        {children}
        <SheetPrimitive.Close className="absolute top-4 right-4 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-ring">
          <XIcon className="h-4 w-4" />
          <span className="sr-only">Close</span>
        </SheetPrimitive.Close>
      </SheetPrimitive.Content>
    </>
  );
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("flex flex-col gap-1.5 p-4", className)} {...props} />;
}

function SheetTitle({ className, ...props }: React.ComponentProps<typeof SheetPrimitive.Title>) {
  return <SheetPrimitive.Title className={cn("text-foreground font-semibold", className)} {...props} />;
}

function SheetDescription({ className, ...props }: React.ComponentProps<typeof SheetPrimitive.Description>) {
  return <SheetPrimitive.Description className={cn("text-main text-sm", className)} {...props} />;
}

interface NotificationPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const NotificationPanel: React.FC<NotificationPanelProps> = ({
  open,
  onOpenChange,
}) => {
  const {
    notifications,
    unreadCount,
    setNotifications,
    setUnreadCount,
    syncNotifications,
  } = useNotifications();
  const [notificationFilter, setNotificationFilter] = useState<
    "all" | "read" | "unread"
  >("all");
  const [loading, setLoading] = useState(false);

  const filteredNotifications = notifications.filter((n) => {
    if (notificationFilter === "all") return true;
    if (notificationFilter === "read") return n.is_read;
    if (notificationFilter === "unread") return !n.is_read;
    return true;
  });

  const markAllAsRead = async () => {
    const unreadIds = notifications.filter((n) => !n.is_read).map((n) => n.id);

    if (unreadIds.length === 0) return;

    const result = await markNotificationAsRead(unreadIds); // ✅ single API call

    if (result.success) {
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } else {
      console.warn("Failed to mark all as read:", result.message);
    }
  };

  // VAISHNAVI ADDED LOADING
  const clearAllNotifications = async () => {
    try {
      setLoading(true);
      const result = await clearAllNotificationsApi();
      // handle both {success: true} and raw number response
      const isSuccess = result?.success === true || typeof result === "number";
      if (isSuccess) {
        setNotifications([]);
        setUnreadCount(0);
        await syncNotifications();
      } else {
        console.warn("Failed to clear notifications:", result?.message);
      }
    } catch (error) {
      console.error("Error clearing notifications:", error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Find a redirect value. Handles every shape stored so far:
   *  - redirect_params as resolved values: { user_id: 12 }
   *  - redirect_params as the template's NAME list: ["user_id", ...]
   *    (value then has to come from data)
   *  - data flat ({ user_id }) or grouped by account type ({ User: { user_id } })
   */
  const getRedirectValue = (notification: any, param: string) => {
    const params = notification?.redirect_params;
    if (params && !Array.isArray(params) && typeof params === "object") {
      const v = params[param];
      if (v !== undefined && v !== null && v !== "") return v;
    }

    const data = notification?.data;
    if (data && typeof data === "object") {
      const direct = data[param];
      if (direct !== undefined && direct !== null && direct !== "") return direct;

      for (const group of Object.values(data)) {
        if (group && typeof group === "object" && !Array.isArray(group)) {
          const v = (group as Record<string, any>)[param];
          if (v !== undefined && v !== null && v !== "") return v;
        }
      }
    }

    return undefined;
  };

  const handleNotificationClick = async (notification: any) => {
    // Mark notification as read (and reflect it immediately in the panel)
    const notificationId = notification.notification_id ?? notification.id;
    if (!notification.is_read && notificationId !== undefined && notificationId !== null) {
      try {
        const result = await markNotificationAsRead(notificationId);
        if (result?.success !== false) {
          setNotifications((prev) =>
            prev.map((n) =>
              (n.notification_id ?? n.id) === notificationId
                ? { ...n, is_read: true }
                : n,
            ),
          );
          setUnreadCount((prev) => Math.max(prev - 1, 0));
        }
      } catch (error) {
        console.error("Error marking notification as read:", error);
      }
    }

    const redirectKey = notification.redirect_key as NotificationRedirectKey;

    if (!redirectKey) {
      return;
    }

    const config = NOTIFICATION_REDIRECTS[redirectKey];

    if (!config) {
      console.warn(`No notification configuration found for: ${redirectKey}`);
      return;
    }

    const params = new URLSearchParams();

    for (const param of config.params || []) {
      const value = getRedirectValue(notification, param);

      if (value !== undefined && value !== null) {
        params.set(param, String(value));
      }
    }

    if (config.tab) {
      params.set("tab", config.tab);
    }

    const queryString = params.toString();

    const url = queryString ? `${config.url}?${queryString}` : config.url;

    window.location.href = url;
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Notifications
              {unreadCount > 0 && (
                <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                  {unreadCount}
                </span>
              )}
            </span>
          </SheetTitle>
          <SheetDescription>
            Stay updated with your latest activities
          </SheetDescription>

          {/* Buttons */}
          <div className="max-xl:flex-wrap flex gap-3 mt-4 mb-2">
            <Button
              variant="outline"
              size="sm"
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
            >
              <CheckCircle className="h-4 w-4 mr-2" /> Mark all as read
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={clearAllNotifications}
              disabled={filteredNotifications.length === 0}
            >
              <Trash2 className="h-4 w-4 mr-2" /> Clear
            </Button>
          </div>

          {/* Filter tabs */}
          <div className="max-xl:flex-wrap flex gap-2 mt-2 border-b">
            {["all", "read", "unread"].map((filter) => {
              const count =
                filter === "all"
                  ? notifications.length
                  : filter === "read"
                    ? notifications.filter((n) => n.is_read).length // ✅ use is_read
                    : notifications.filter((n) => !n.is_read).length; // ✅ use is_read
              return (
                <button
                  key={filter}
                  onClick={() => setNotificationFilter(filter as any)}
                  className={`px-4 py-2 transition-all ${notificationFilter === filter
                      ? "border-b-2 border-blue-600 text-blue-600 dark:text-blue-400"
                      : "text-foreground hover:text-gray-700 dark:hover:text-gray-300"
                    }`}
                >
                  {filter.charAt(0).toUpperCase() + filter.slice(1)}
                  {count > 0 && (
                    <span
                      className={`ml-2 text-xs px-2 py-0.5 rounded-full transition-colors ${filter === "unread"
                          ? "bg-red-500 text-white"
                          : "bg-muted text-main border border-border"
                        }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </SheetHeader>

        {/* Notification list */}

        {loading ? (
          <Loader />
        ) : (
          <div className="px-6 pb-6 space-y-3 mt-4">
            {filteredNotifications.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-foreground">
                  {notificationFilter === "read"
                    ? "No read notifications"
                    : notificationFilter === "unread"
                      ? "No unread notifications"
                      : "No notifications"}
                </p>
              </div>
            ) : (
              filteredNotifications.map((n) => {
                return (
                  <div
                    key={n.id}
                    className={`relative p-4 rounded-lg border group transition-colors ${n.is_read
                        ? "bg-muted/40 border-border"
                        : "bg-blue-500/10 border-blue-500/20"
                      }`}
                  >
                    <h4 className="font-medium text-sm text-foreground">
                      {n.title}
                    </h4>

                    <p className="text-sm text-main">{n.message}</p>

                    {/* Eye icon: redirect OR open modal */}
                    <button
                      type="button"
                      onClick={() => handleNotificationClick(n)}
                      className="absolute top-2 right-2 opacity-0 group-hover:opacity-100
 transition-opacity text-main hover:text-foreground"
                    >
                      <Eye className="h-5 w-5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
};
