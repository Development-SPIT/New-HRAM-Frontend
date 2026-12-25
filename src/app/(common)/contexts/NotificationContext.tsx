
//   return (
//     <NotificationContext.Provider
//       value={{
//         notifications,
//         unreadCount,
//         setNotifications,
//         setUnreadCount,
//         syncNotifications
//       }}
//     >
//       {children}
//     </NotificationContext.Provider>
//   );
// };

"use client";

import assetclient from "@/services/subscription/assetClient";
import { isBillingReadyForHrms } from "@/services/subscription/billingClient";
import { getTenantNotificationIdentity } from "@/services/subscription/restrictionApi";
import { useAuthStore } from "@/app/(auth)/store/authStore";
import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { io, Socket } from "socket.io-client";

interface NotificationContextType {
  notifications: any[];
  unreadCount: number;
  setNotifications: React.Dispatch<React.SetStateAction<any[]>>;
  setUnreadCount: React.Dispatch<React.SetStateAction<number>>;
  syncNotifications: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | null>(null);

const BILLING_API_URL = process.env.NEXT_PUBLIC_BILLING_API_URL;

// Live socket sign-in check. The socket is served by Billing, which cannot read
// Asset's login cookies, so the signed-in user asks Asset for a short-lived
// ticket and shows it when connecting.
//   ok          — ticket received
//   denied      — Asset says the session is gone (do not reconnect)
//   unavailable — not configured / network problem (connect the old way)
type SocketTicketResult =
  | { status: "ok"; ticket: string }
  | { status: "denied" }
  | { status: "unavailable" };

const fetchSocketTicket = async (): Promise<SocketTicketResult> => {
  try {
    const res = await assetclient.get("/auth/socket-ticket");
    const ticket = res?.data?.ticket;
    return typeof ticket === "string" && ticket
      ? { status: "ok", ticket }
      : { status: "unavailable" };
  } catch (err: any) {
    const code = err?.response?.status;
    return code === 401 || code === 403
      ? { status: "denied" }
      : { status: "unavailable" };
  }
};

// NA-2830: one cache entry PER organisation + user
// ("notifications_cache:<orgId>:<userId>"), so Org A's list can never be
// painted for Org B. The legacy "notifications_cache" snapshot is tagged
// with its owner and is never used to hydrate the UI.
const CACHE_PREFIX = "notifications_cache:";
const LEGACY_CACHE_KEY = "notifications_cache";
const cacheKeyFor = (identityKey: string) => `${CACHE_PREFIX}${identityKey}`;
// Legacy numeric user ID for existing consumers. Never trusted for identity;
// the server session is re-read because another tab can switch organisations.
const USER_CACHE_KEY = "tenant_user_id";
// Written by sign-in / logout in any tab (signIn.ts, session.ts).
const AUTH_EVENT_KEYS = ["login-event", "logout-event"];
// Compatibility marker for the last successful sync; never used to gate requests.
const SYNC_MARKER_KEY = "notifications_synced";
// Minimum gap between focus/visibility re-syncs.
const FOCUS_SYNC_MIN_INTERVAL_MS = 15_000;
// Debounce after a live socket event before reconciling with the server.
const LIVE_RECONCILE_DELAY_MS = 600;
// NA-2943: safety-net poll while the tab is visible, so a notification whose
// live push was missed (socket rebuilt / proxy dropped the upgrade) still shows
// up within a minute — never only after logout + login.
const VISIBLE_POLL_INTERVAL_MS = 60_000;
// Fired by actions that change notifications server-side (e.g. acknowledging
// a policy) so the bell refreshes immediately.
export const NOTIFICATIONS_REFRESH_EVENT = "notifications:refresh";

type Identity = { userId: number; organizationId: number | null };

const safeGet = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const safeSet = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage unavailable — in-memory state still works */
  }
};

const safeRemove = (key: string) => {
  try {
    localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
};

const identityKeyOf = (identity: Identity | null) =>
  identity ? `${identity.organizationId ?? ""}:${identity.userId}` : null;

const normaliseNotification = (n: any) => {
  const id = n?.notification_id ?? n?.id;
  return { ...n, id, notification_id: id };
};

export const NotificationProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const pathname = usePathname();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isAuthInitializing = useAuthStore((state) => state.isAuthInitializing);
  const permissionStateReady = isAuthenticated && !isAuthInitializing;

  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [identity, setIdentity] = useState<Identity | null>(null);

  const identityKey = identityKeyOf(identity);

  const identityRef = useRef<Identity | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const syncSeqRef = useRef(0);
  const lastSyncAtRef = useRef(0);
  const seenIdsRef = useRef<Set<string>>(new Set());
  const reconcileTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  identityRef.current = identity;

  // Keep the set of known ids in step with the list (used to de-duplicate
  // socket events without side effects inside state updaters).
  useEffect(() => {
    seenIdsRef.current = new Set(
      notifications
        .map((n) => n?.id)
        .filter((id) => id !== undefined && id !== null)
        .map(String),
    );
  }, [notifications]);

  // ----------------------------
  // 1. RESOLVE WHO IS SIGNED IN
  //
  // The provider lives in the root layout, so it mounts on the sign-in page
  // too. Re-check on every navigation: picks the user up after sign-in,
  // drops them after logout (logout clears USER_CACHE_KEY), and never keeps
  // a previous user's id in memory.
  // ----------------------------
  // The identity always comes from the server (session cookies). The cached
  // copy is NOT trusted: cookies are shared by every tab, so signing in to
  // Org B in one tab silently switches the whole browser — a tab that kept
  // Org A's cached identity went on showing (and listening for) Org A's
  // notifications under Org B's session.
  const resolveIdentity = useCallback(async () => {
    // Without a session the backend answers 401, which would send a visitor of
    // sign-up or forgot-password to the sign-in page.
    if (!useAuthStore.getState().isAuthenticated) {
      setIdentity(null);
      return;
    }
    const fresh = await getTenantNotificationIdentity();

    if (fresh) {
      safeSet(USER_CACHE_KEY, String(fresh.userId));
      setIdentity((prev) =>
        identityKeyOf(prev) === identityKeyOf(fresh) ? prev : fresh,
      );
    } else {
      setIdentity(null);
    }
  }, []);

  useEffect(() => {
    resolveIdentity();
  }, [pathname, isAuthenticated, resolveIdentity]);

  // NA-2829: when the session ends in THIS tab (logout, forced logout from
  // the API interceptor, session gate), drop the count, list, identity and
  // live socket immediately — don't wait for the redirect / next navigation.
  const wasAuthenticatedRef = useRef(false);
  useEffect(() => {
    if (isAuthenticated) {
      wasAuthenticatedRef.current = true;
      return;
    }
    if (isAuthInitializing || !wasAuthenticatedRef.current) return;
    wasAuthenticatedRef.current = false;

    syncSeqRef.current++; // discard any in-flight sync
    if (reconcileTimerRef.current) {
      clearTimeout(reconcileTimerRef.current);
      reconcileTimerRef.current = null;
    }
    if (socketRef.current) {
      socketRef.current.removeAllListeners();
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    seenIdsRef.current = new Set();
    lastSyncAtRef.current = 0;
    setNotifications([]);
    setUnreadCount(0);
    setIdentity(null);
  }, [isAuthenticated, isAuthInitializing]);

  // Another tab signed in / out → re-check who this tab belongs to now.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key && AUTH_EVENT_KEYS.includes(e.key)) resolveIdentity();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [resolveIdentity]);

  // ----------------------------
  // 2. RESET / HYDRATE WHEN THE USER CHANGES
  // ----------------------------
  useEffect(() => {
    safeRemove(LEGACY_CACHE_KEY);

    if (!identityKey) {
      safeRemove(SYNC_MARKER_KEY);
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    // Show this organisation + user's last known list instantly.
    try {
      const cached = JSON.parse(safeGet(cacheKeyFor(identityKey)) || "null");
      if (cached && cached.owner === identityKey) {
        const cachedList: any[] = Array.isArray(cached.list) ? cached.list : [];
        setNotifications(cachedList);
        setUnreadCount(
          cachedList.filter((notification) => !notification.is_read).length,
        );
        return;
      }
    } catch {
      /* corrupt cache — ignore */
    }

    setNotifications([]);
    setUnreadCount(0);
  }, [identityKey, permissionStateReady]);

  // Persist for instant paint on the next page load (server stays the source
  // of truth — every load re-syncs below).
  useEffect(() => {
    if (!identityKey || !permissionStateReady) return;
    safeSet(
      cacheKeyFor(identityKey),
      JSON.stringify({
        owner: identityKey,
        list: notifications,
        count: unreadCount,
      }),
    );
  }, [identityKey, notifications, unreadCount, permissionStateReady]);

  // ----------------------------
  // 3. SYNC FROM THE SERVER
  // ----------------------------
  const syncNotifications = useCallback(async () => {
    const current = identityRef.current;
    if (!current) return;

    const seq = ++syncSeqRef.current;

    try {
      const listRes = await assetclient.get(
        `/organizational-profile/in-app?recipient_id=${current.userId}`,
      );

      // A newer sync started, or the user changed, while this was in flight.
      if (
        seq !== syncSeqRef.current ||
        identityKeyOf(identityRef.current) !== identityKeyOf(current)
      ) {
        return;
      }

      const list: any[] = Array.isArray(listRes.data?.data)
        ? listRes.data.data.map(normaliseNotification)
        : [];
      const unreadCount = list.filter((notification) => !notification.is_read).length;

      setNotifications(list);
      setUnreadCount(unreadCount);
      lastSyncAtRef.current = Date.now();
      safeSet(SYNC_MARKER_KEY, String(lastSyncAtRef.current));
      safeSet(
        LEGACY_CACHE_KEY,
        JSON.stringify({
          owner: identityKeyOf(current),
          list,
          count: unreadCount,
        }),
      );
    } catch (err) {
      console.error("Notification sync failed", err);
    }
  }, []);

  const scheduleReconcile = useCallback(() => {
    if (reconcileTimerRef.current) clearTimeout(reconcileTimerRef.current);
    reconcileTimerRef.current = setTimeout(() => {
      reconcileTimerRef.current = null;
      syncNotifications();
    }, LIVE_RECONCILE_DELAY_MS);
  }, [syncNotifications]);

  // Always sync when a user becomes active (every page load). The old code
  // synced only once per login, so anything the socket missed stayed hidden
  // until the next logout/login.
  useEffect(() => {
    if (!identityKey || !permissionStateReady) return;
    syncNotifications();
  }, [identityKey, permissionStateReady, syncNotifications]);

  // Re-sync when the tab comes back (laptop sleep, network drop, background tab).
  useEffect(() => {
    if (!identityKey || !permissionStateReady) return;

    const onVisible = () => {
      if (document.visibilityState !== "visible") return;
      if (Date.now() - lastSyncAtRef.current < FOCUS_SYNC_MIN_INTERVAL_MS) return;
      // The session may belong to another organisation by now (signed in
      // elsewhere in this browser); an identity change re-syncs by itself.
      resolveIdentity();
      syncNotifications();
    };

    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);

    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
    };
  }, [identityKey, permissionStateReady, syncNotifications, resolveIdentity]);

  // ----------------------------
  // 4. SOCKET (LIVE PUSH)
  // ----------------------------
  useEffect(() => {
    const current = identityRef.current;
    if (
      !identityKey ||
      !current ||
      !BILLING_API_URL ||
      // Billing would add HRMS users to the rooms of Asset users with the same id.
      !isBillingReadyForHrms ||
      !permissionStateReady
    ) return;

    const query: Record<string, string> = { userId: String(current.userId) };
    if (current.organizationId !== null) {
      query.organizationId = String(current.organizationId);
    }

    const socket = io(BILLING_API_URL, {
      path: "/socket.io",
      transports: ["polling", "websocket"],
      query,
      // A fresh ticket on every connect / reconnect (each one lives 60 s).
      auth: (cb) => {
        fetchSocketTicket().then((r) =>
          cb(r.status === "ok" ? { ticket: r.ticket } : {}),
        );
      },
      reconnection: true,
      autoConnect: true,
      // Own manager per identity, so a user switch never reuses the old query.
      forceNew: true,
    });

    socketRef.current = socket;

    // The server closes a socket when its time limit is reached or the session
    // ends. socket.io does not retry a server-closed socket by itself, so retry
    // here — but only while Asset still accepts the session, with a growing
    // pause so a refused socket can never spin.
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let serverCloses = 0;
    let connectedAt = 0;

    socket.on("connect", () => {
      connectedAt = Date.now();
    });

    // Anything published while the socket was down is fetched on reconnect.
    socket.io.on("reconnect", () => {
      syncNotifications();
    });

    socket.on("bell-notification", (data: any) => {
      // Defence in depth: the server scopes rooms by organisation; still
      // ignore anything stamped for another organisation.
      const eventOrg = data?.organization_id;
      if (
        eventOrg !== undefined &&
        eventOrg !== null &&
        current.organizationId !== null &&
        String(eventOrg) !== String(current.organizationId)
      ) {
        return;
      }

      const notification = normaliseNotification({ is_read: false, ...data });
      const key =
        notification.id === undefined || notification.id === null
          ? null
          : String(notification.id);

      if (!key || !seenIdsRef.current.has(key)) {
        if (key) seenIdsRef.current.add(key);
        setNotifications((prev) => [notification, ...prev]);
        if (!notification.is_read) setUnreadCount((prev) => prev + 1);
      }

      // Reconcile with the server copy (authoritative ids, redirect data, count).
      scheduleReconcile();
    });

    socket.on("disconnect", (reason) => {
      if (reason !== "io server disconnect") return;

      if (connectedAt && Date.now() - connectedAt > 60_000) serverCloses = 0;
      const wait = Math.min(60_000, 2_000 * 2 ** serverCloses);
      serverCloses += 1;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      reconnectTimer = setTimeout(async () => {
        const r = await fetchSocketTicket();
        if (r.status !== "ok") return; // signed out, or no ticket available
        if (socketRef.current === socket && !socket.connected) socket.connect();
      }, wait);
    });

    return () => {
      if (reconnectTimer) clearTimeout(reconnectTimer);
      socket.removeAllListeners();
      socket.io.off("reconnect");
      socket.disconnect();
      if (socketRef.current === socket) socketRef.current = null;
    };
  }, [identityKey, permissionStateReady, syncNotifications, scheduleReconcile]);

  // NA-2943 / NA-2944: explicit refresh requests, navigation, and a visible-tab
  // poll — the bell never depends on the live push alone.
  useEffect(() => {
    if (!identityKey || !permissionStateReady) return;
    const onRefresh = () => syncNotifications();
    window.addEventListener(NOTIFICATIONS_REFRESH_EVENT, onRefresh);
    const timer = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      syncNotifications();
    }, VISIBLE_POLL_INTERVAL_MS);
    return () => {
      window.removeEventListener(NOTIFICATIONS_REFRESH_EVENT, onRefresh);
      clearInterval(timer);
    };
  }, [identityKey, permissionStateReady, syncNotifications]);

  useEffect(() => {
    if (!identityKey || !permissionStateReady) return;
    if (Date.now() - lastSyncAtRef.current < FOCUS_SYNC_MIN_INTERVAL_MS) return;
    syncNotifications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(
    () => () => {
      if (reconcileTimerRef.current) clearTimeout(reconcileTimerRef.current);
    },
    [],
  );

  // ----------------------------
  // PROVIDER
  // ----------------------------
  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        setNotifications,
        setUnreadCount,
        syncNotifications,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context)
    throw new Error("useNotifications must be used inside NotificationProvider");
  return context;
};
