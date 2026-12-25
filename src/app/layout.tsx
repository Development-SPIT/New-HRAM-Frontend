'use client';

import { ThemeProvider } from "@/app/(common)/(components)/ThemeProvider";
import { usePathname } from "next/navigation";
import { useEffect, Suspense } from "react";
import { Toaster } from './(common)/(components)/(models)/sonner';
import AuthGuard from "@/app/(auth)/components/AuthGuard";
import { NotificationProvider } from "./(common)/contexts/NotificationContext";
import "./globals.css";
import AuthProvider from "@/app/(auth)/components/AuthProvider";

import { PUBLIC_ROUTES } from "@/constants/routes";

function RootLayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Cross-tab sign-in / sign-out handling lives in lib/sessionSync.ts
  // (started by AuthProvider). It hard-reloads tabs whose identity is no
  // longer current instead of soft-navigating with the old user's state.

  // ✅ Page title
  useEffect(() => {
    if (!pathname) return;
    const baseTitle = "Norbik HRMS";
    const segments = pathname.split("/").filter(Boolean);
    if (segments.length === 0) { document.title = baseTitle; return; }
    const lastSegment = segments[segments.length - 1].split("?")[0];
    const formattedTitle = lastSegment
      .replace(/[-_]/g, " ")
      .split(" ")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
    document.title = `${formattedTitle} | ${baseTitle}`;
  }, [pathname]);

  // ✅ NO useAutoLogout — backend handles inactivity via refresh token expiry

  const themeInitScript = `(function(){try{var p=${JSON.stringify(PUBLIC_ROUTES)};var isPublic=p.indexOf(location.pathname)!==-1;var pref=localStorage.getItem("theme_preferences")||sessionStorage.getItem("theme_preferences");var t=pref?JSON.parse(pref).theme:"system";var d=t==="dark"||(t==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);if(!isPublic&&d){document.documentElement.classList.add("dark");}else{document.documentElement.classList.remove("dark");}}catch(e){}})();`;

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <title>Norbik HRMS</title>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>

      <body>
        <ThemeProvider>
          <Toaster
            className={pathname === "/" ? undefined : "bg-background text-foreground"}
            position="bottom-right"
            closeButton={pathname !== "/"}
            toastOptions={
              pathname === "/"
                ? undefined
                : { preventDuplicates: true }
            }
          />

          <NotificationProvider>
            <AuthProvider>
              <Suspense fallback={null}>
                <AuthGuard>
                  {children}
                </AuthGuard>
              </Suspense>
            </AuthProvider>
          </NotificationProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <RootLayoutContent>
      {children}
    </RootLayoutContent>
  );
}