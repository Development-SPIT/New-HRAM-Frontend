'use client'
import "../../globals.css";
import { usePathname } from "next/navigation";
import { ThemeProvider } from "@/app/(common)/(components)/ThemeProvider";
import SiteHeader from "@/components/marketing/SiteHeader";

/**
 * Public entry pages that get the marketing header (Pricing · Sign in · Sign up).
 * Pricing lives at /sign-up?pricing=true, so it's covered by "/sign-up".
 * Flow pages (OTP, set-new-password, renewal, payment…) stay header-free on purpose.
 */
const HEADER_ROUTES = ["/sign-in", "/sign-up", "/forgot-password", "/contact-sales"];

export default function AuthPagesLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    const pathname = usePathname();
    const showHeader = HEADER_ROUTES.includes(pathname ?? "");

    return (
        <ThemeProvider>
            {showHeader ? (
                <div className="na-auth-shell">
                    <SiteHeader variant="solid" />
                    <div className="na-auth-body">{children}</div>
                </div>
            ) : (
                children
            )}
        </ThemeProvider>
    );
}
