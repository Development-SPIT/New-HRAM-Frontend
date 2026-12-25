"use client";

import { getLandingRoute } from "@/app/utils/permissionUtils";
import { CancelActionButton } from "@/app/(common)/(components)/(models)/buttons";
import { Button } from "@/app/(common)/(components)/(models)/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/app/(common)/(components)/(models)/card";
import LogoLoader from "@/app/(common)/(components)/(models)/LogoLoader";
import { Logo } from "@/app/(common)/(components)/Logo";
import { ShieldAlert } from "lucide-react";
import { useState } from "react";
import { performLogout } from "@/app/(auth)/api/session";
import { useAuthStore } from "@/app/(auth)/store/authStore";

/**
 * Guards the public account-recovery pages (password link, forgot password,
 * OTP) against an existing session in the same browser.
 *
 * All tabs share one cookie jar. When an admin resets a user's password and
 * the e-mailed link is opened in the admin's own browser, the page used to run
 * inside the admin's session — and the user "got in" seeing the admin's data.
 * Now the page shows who is signed in and asks for an explicit sign-out before
 * it renders anything else. Nothing of the existing session is shown beyond
 * the name needed to make that decision.
 */
export default function ActiveSessionGate({
  children,
  targetEmail,
  purpose = "this page",
}: {
  children: React.ReactNode;
  /** Account the link/flow is for, when known. */
  targetEmail?: string | null;
  purpose?: string;
}) {
  const isAuthInitializing = useAuthStore((s) => s.isAuthInitializing);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const [signingOut, setSigningOut] = useState(false);

  if (isAuthInitializing) {
    return <LogoLoader fullPage label="Checking session..." />;
  }

  if (!isAuthenticated) return <>{children}</>;

  const currentEmail = user?.email ?? "";
  const currentName =
    [user?.first_name, user?.last_name].filter(Boolean).join(" ") || currentEmail || "another user";
  const sameAccount =
    !!targetEmail && !!currentEmail && targetEmail.toLowerCase() === currentEmail.toLowerCase();

  const signOutAndContinue = async () => {
    setSigningOut(true);
    // Ends the session on the server and in every tab; stays on this page.
    await performLogout(null);
    setSigningOut(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/50 px-4">
      <div className="w-full max-w-md" data-testid="active-session-gate">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <Logo size="2xl" />
          </div>
        </div>
        <Card>
          <CardHeader className="space-y-2">
            <div className="flex justify-center">
              <ShieldAlert className="h-10 w-10 text-amber-500" />
            </div>
            <CardTitle className="text-center">You are already signed in</CardTitle>
            <CardDescription className="text-center">
              This browser is signed in as <strong>{currentName}</strong>
              {currentEmail && currentName !== currentEmail ? ` (${currentEmail})` : ""}.
              {targetEmail && !sameAccount ? (
                <>
                  {" "}
                  This link is for <strong>{targetEmail}</strong>.
                </>
              ) : null}{" "}
              To continue with {purpose}, sign out first. All tabs of this browser will be signed out.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button
              className="w-full"
              onClick={signOutAndContinue}
              disabled={signingOut}
              data-testid="active-session-signout"
            >
              {signingOut ? "Signing out..." : "Sign out and continue"}
            </Button>
            <CancelActionButton
              variant="outline"
              className="w-full"
              onClick={() => window.location.replace(getLandingRoute())}
              disabled={signingOut}
              data-testid="active-session-cancel"
            >
              Cancel and return to my session
            </CancelActionButton>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
