"use client"

import { Button } from "@/app/(common)/(components)/(models)/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/app/(common)/(components)/(models)/card";
import { Checkbox } from "@/app/(common)/(components)/(models)/checkbox";
import { Input } from "@/app/(common)/(components)/(models)/input";
import { Label } from "@/app/(common)/(components)/(models)/label";
import { PrivacyPolicyPage } from "@/app/(common)/(components)/(models)/legal/PrivacyPolicyPage";
import { TermsAndConditionsPage } from "@/app/(common)/(components)/(models)/legal/TermsAndConditionsPage";
import Cookies from "js-cookie";
import { AlertTriangle, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { loginUser } from "@/app/(auth)/api/signIn";
import { useAuthStore } from "@/app/(auth)/store/authStore";

import { Eye, EyeOff } from "lucide-react";
interface LoginPageProps {
  onLogin?: () => void;
  onSwitchToSignup?: () => void;
}
// Plain wording for the reasons billing can refuse a sign-in
function describeBlock(
  block: { reason: string; isTrial: boolean; expiredOn: string | null; planName: string | null },
  fallback: string,
) {
  const value = block.expiredOn ? new Date(block.expiredOn) : null;
  const date =
    value && !Number.isNaN(value.getTime())
      ? value.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
      : "";
  const plan = block.planName ? `Your ${block.planName} plan` : block.isTrial ? "Your free trial" : "Your subscription";
  const title = block.isTrial ? "Free trial expired" : "Subscription expired";

  if (block.reason === "expired") {
    return {
      title,
      message: `${plan} expired${date ? ` on ${date}` : ""}. Please contact your administrator.`,
    };
  }
  // Switched off from the billing portal. Its date has not passed yet, so it is
  // the renewal date, not the day access stopped.
  if (block.reason === "login_restricted") {
    return {
      title,
      message: `${plan} has expired${date ? ` (renewal date ${date})` : ""}. Please contact your administrator.`,
    };
  }
  return { title: "Sign-in is not available", message: fallback };
}

function LoginPage({
  onLogin,
  onSwitchToSignup,
}: LoginPageProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  // Set when the organisation may not sign in (expired trial or subscription)
  const [blocked, setBlocked] = useState<{ title: string; message: string } | null>(null);
  const [showTerms, setShowTerms] = useState(false);
  const [showPrivacyPolicy, setShowPrivacyPolicy] = useState(false);
  const [isChecking, setIsChecking] = useState(true); // prevent premature render
  const [showPassword, setShowPassword] = useState(false);
  const { setUser } = useAuthStore();


  useEffect(() => {
    // Purge legacy plaintext password cookie if present
    if (Cookies.get("remembered_users")) {
      Cookies.remove("remembered_users", { path: "/" });
      Cookies.remove("remembered_users");
    }

    const rememberedEmail = Cookies.get("remembered_email");
    if (rememberedEmail) {
      setEmail(rememberedEmail);
      setRememberMe(true);
    }

    // Arriving from "Password updated → Proceed to login".
    try {
      const fromLink = new URLSearchParams(window.location.search).get("email");
      if (fromLink && /^[^\s@]+@[^\s@]+$/.test(fromLink)) setEmail(fromLink);
    } catch {
      /* ignore */
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setBlocked(null);
    const sanitizedEmail = email.trim();
    const result: any = await loginUser(sanitizedEmail, password, rememberMe);
    if (result.user) {
      setUser(result.user);
    }

    if (result.redirect) {
      toast.success("login successfully !")
      window.location.href = result.redirect;
    } else if (result.blocked) {
      setBlocked(describeBlock(result.blocked, result.error));
    } else if (result.error) {
      toast.error(result.error);
    }

    setIsLoading(false);
  };


  const handleShowTerms = () => {
    setShowTerms(true);
  };

  const handleShowPrivacyPolicy = () => {
    setShowPrivacyPolicy(true);
  };

  const handleBackToLoginFromTerms = () => {
    setShowTerms(false);
  };

  const handleBackToLoginFromPrivacy = () => {
    setShowPrivacyPolicy(false);
  };

  // If showing terms page, render it instead of login form
  if (showTerms) {
    return <TermsAndConditionsPage onBack={handleBackToLoginFromTerms} />;
  }

  // If showing privacy policy page, render it instead of login form
  if (showPrivacyPolicy) {
    return <PrivacyPolicyPage onBack={handleBackToLoginFromPrivacy} />;
  }


  const handleForgotPassword = () => {
    window.location.href = "/forgot-password";

  }

  const redirectToSignup = () => {
    window.location.href = `/sign-up`;
  };

  const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/50 px-4 py-10">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4 text-[28px]">
            Sign In
          </h1>

          <p className="text-main">
            Sign in to your account to continue
          </p>
        </div>

        {/* Login Form */}
        <Card>
          <CardHeader className="space-y-1">
            <CardTitle className="text-center">Welcome back</CardTitle>
            <CardDescription className="text-center">
              Enter your credentials to access your account
            </CardDescription>
          </CardHeader>
          <CardContent>
            {blocked && (
              <div
                role="alert"
                className="mb-4 flex gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-left dark:border-red-800 dark:bg-red-950/30"
              >
                <AlertTriangle className="h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-red-700 dark:text-red-300">{blocked.title}</p>
                  <p className="text-sm text-red-700 dark:text-red-300">{blocked.message}</p>
                  <a href="/contact-sales" className="text-sm font-medium text-primary hover:underline">
                    Contact sales
                  </a>
                </div>
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center gap-1">
                  <Label htmlFor="email">Email address</Label>
                  <span className="text-red-500 leading-none">*</span>
                </div>
                <Input
                  id="email"
                  type="text"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => {
                    const value = e.target.value;

                    if (
                      value === "" ||
                      (!value.startsWith(" ") && !value.endsWith(" "))
                    ) {
                      setEmail(value);
                    }
                  }}
                  autoComplete="username"
                  required
                  disabled={isLoading}
                  className="border border-border"
                />
              </div>

              <div className="space-y-2">
                <div className="max-xl:flex-wrap max-xl:gap-2 flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <Label htmlFor="password">Password</Label>
                    <span className="text-red-500 leading-none">*</span>
                  </div>
                  <button
                    type="button"
                    className="text-sm text-primary hover:underline"
                    disabled={isLoading}
                    onClick={handleForgotPassword}
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => {
                      const value = e.target.value;

                      if (value === "" || (!value.startsWith(" ") && !value.endsWith(" "))) {
                        setPassword(value);
                      }
                    }}
                    autoComplete="current-password"
                    required
                    disabled={isLoading}
                    className="border border-border pr-10" // add right padding
                  />

                  {/* Eye toggle button */}
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    disabled={isLoading}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="remember"
                  checked={rememberMe}
                  onCheckedChange={(checked) => setRememberMe(!!checked)}
                  disabled={isLoading}
                />
                <Label htmlFor="remember" className="text-sm">
                  Remember me
                </Label>
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={
                  isLoading ||
                  !email.trim() ||
                  !password ||
                  !isValidEmail(email) ||
                  email !== email.trim() ||
                  password !== password.trim()
                }
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  "Sign in"
                )}
              </Button>
            </form>

            {/* Signup Link */}
            <div className="mt-6 text-center text-sm text-main">
              <p>
                Don't have an account?{" "}
                <button
                  className="text-primary hover:underline font-medium"
                  onClick={redirectToSignup}
                  disabled={isLoading}
                >
                  Sign up
                </button>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="mt-8 text-center text-xs text-main">
          <p>© 2026 Norbik HRMS. All rights reserved.</p>
          <p className="mt-1">
            By signing in, you agree to our{" "}
            <button
              className="text-primary hover:underline"
              onClick={handleShowTerms}
            >
              Terms of Service
            </button>{" "}
            and{" "}
            <button
              className="text-primary hover:underline"
              onClick={handleShowPrivacyPolicy}
            >
              Privacy Policy
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}


export default LoginPage