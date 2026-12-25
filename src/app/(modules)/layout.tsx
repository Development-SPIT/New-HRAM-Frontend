"use client";
import "@/lib/axiosConfig";


import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import DynamicSidebar from "../(common)/(components)/(models)/sidebar/DynamicSidebar";
import { ThemeProvider } from "../(common)/(components)/ThemeProvider";
import AuthGuard from "@/app/(auth)/components/AuthGuard";
import { SettingsProvider } from "../(common)/org-settings/OrgSettingsContext";
import "../globals.css";
import { AppContextsProvider } from "./contexts/AppContextsProvider";
import { CountProvider } from "./contexts/CountContext";
import { OrgRefreshProvider } from "./contexts/org-setting-refresh-context/OrgRefreshContext";
import PermissionSync from "../permissions/PermissionSync";
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Memoize the QueryClient so it is created ONCE per mount instead of on every
  // re-render (a fresh client each render throws away all cached queries and is
  // a major cause of the "data reloads / needs a refresh" flakiness). Also give
  // it sane defaults so cached data isn't treated as stale on every mount.
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5 * 60 * 1000, // 5 min: don't refetch on every mount
            gcTime: 10 * 60 * 1000,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      }),
  );

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(() => {
    const stored = localStorage.getItem("sidebar-collapsed");
    return stored !== null ? stored === "true" : false; // default OPEN
  });

  // Below the desktop breakpoint the sidebar is an off-canvas drawer. This is
  // view state only: the saved desktop collapse preference is not touched.
  const [isNarrow, setIsNarrow] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const query = window.matchMedia("(max-width: 1023.98px)");
    const sync = () => {
      setIsNarrow(query.matches);
      setIsDrawerOpen(false);
    };
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    setIsDrawerOpen(false);
  }, [pathname]);

  return (
    <>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <OrgRefreshProvider>
            <SettingsProvider>
              {/* <div className="min-h-screen bg-gradient-to-br from-gray-50 dark:from-gray-900/40 via-white dark:via-gray-900 to-blue-50 dark:to-blue-950/30"> */}
              <div className="min-h-screen bg-background">
                <AppContextsProvider>

                  {/* NA-2977: keeps permissions fresh; sidebar + page re-check on change */}
                  <PermissionSync>
                  {isDrawerOpen && (
                    <div
                      aria-hidden="true"
                      className="lg:hidden fixed inset-0 z-40 bg-black/50"
                      onClick={() => setIsDrawerOpen(false)}
                    />
                  )}
                  {/* "contents" adds no box; it only closes the drawer when a link is followed */}
                  <div
                    className="contents"
                    onClick={(event) => {
                      if ((event.target as HTMLElement).closest("a")) setIsDrawerOpen(false);
                    }}
                  >
                    <DynamicSidebar
                      isSidebarCollapsed={isNarrow ? false : isSidebarCollapsed}
                      isDrawerOpen={isDrawerOpen}
                      setIsSidebarCollapsed={(value) => {
                        // In the drawer the same button closes it.
                        if (isNarrow) {
                          setIsDrawerOpen(false);
                          return;
                        }
                        setIsSidebarCollapsed(value);
                        localStorage.setItem(
                          "sidebar-collapsed",
                          value.toString(),
                        );
                      }}
                    />
                  </div>

                  <div
                    className={`${
                      isSidebarCollapsed ? "ml-25" : "ml-69"
                    } m-5 flex flex-col min-h-screen max-lg:ml-5 max-lg:min-w-0 max-sm:m-3`}
                  >
                    <div className="lg:hidden mb-3">
                      <button
                        type="button"
                        aria-label="Open menu"
                        aria-expanded={isDrawerOpen}
                        onClick={() => setIsDrawerOpen(true)}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border-divider bg-background text-main"
                      >
                        <Menu className="h-5 w-5" />
                      </button>
                    </div>
                    <main
                      className="transition-all duration-300 flex-1"
                    >
                      <AuthGuard>
                        <CountProvider>{children}</CountProvider>
                      </AuthGuard>
                    </main>
                  </div>
                  </PermissionSync>
                </AppContextsProvider>
              </div>
            </SettingsProvider>
          </OrgRefreshProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </>
  );
}
