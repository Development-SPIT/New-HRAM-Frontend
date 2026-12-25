"use client"

import { getLandingRoute } from "@/app/utils/permissionUtils";
import { Suspense, useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/(common)/(components)/(models)/card';
import { Button } from '@/app/(common)/(components)/(models)/button';
import { Input } from '@/app/(common)/(components)/(models)/input';
import { Label } from '@/app/(common)/(components)/(models)/label';
import { Loader2, Eye, EyeOff, CheckCircle } from 'lucide-react';
import { Logo } from "@/app/(common)/(components)/Logo";
import { TermsAndConditionsPage } from '@/app/(common)/(components)/(models)/legal/TermsAndConditionsPage';
import { PrivacyPolicyPage } from '@/app/(common)/(components)/(models)/legal/PrivacyPolicyPage';
import { setNewPassword } from '@/services/passwordApi';
import { fetchSession } from '@/app/(auth)/api/session';
import { useAuthStore } from '@/app/(auth)/store/authStore';



function SetNewPasswordContent() {
  // This page is for the SIGNED-IN user only (forced / temporary password).
  // The account comes from the session cookies — never from the URL.
  const isAuthInitializing = useAuthStore((s) => s.isAuthInitializing);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const sessionUser = useAuthStore((s) => s.user);

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPasswordValue] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [showPrivacyPolicy, setShowPrivacyPolicy] = useState(false);
  const [linkValid, setLinkValid] = useState<boolean | null>(null);
  const [validationMessage, setValidationMessage] = useState<string | null>(null);
  const [errors, setErrors] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  useEffect(() => {
    if (isAuthInitializing) return;
    if (!isAuthenticated) {
      setLinkValid(false);
      setValidationMessage("Your session has ended. Please sign in again.");
      window.location.replace("/sign-in");
    } else {
      setLinkValid(true);
    }
  }, [isAuthInitializing, isAuthenticated]);

  const validatePasswords = () => {
    const newErrors = { oldPassword: "", newPassword: "", confirmPassword: "" };

    if (!oldPassword) newErrors.oldPassword = "Current password is required";
    if (!newPassword) newErrors.newPassword = "New password is required";
    else if (newPassword.length < 8)
      newErrors.newPassword = "Password must be at least 8 characters";
    else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(newPassword))
      newErrors.newPassword =
        "Password must contain uppercase, lowercase, and number";
    else if (newPassword === oldPassword)
      newErrors.newPassword = "New password must be different from current password";

    if (!confirmPassword)
      newErrors.confirmPassword = "Please confirm your password";
    else if (confirmPassword !== newPassword)
      newErrors.confirmPassword = "Passwords do not match";

    setErrors(newErrors);
    return !newErrors.oldPassword && !newErrors.newPassword && !newErrors.confirmPassword;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    if (newPassword !== confirmPassword) {
      alert("Passwords do not match.");
      return;
    }
    if (!validatePasswords()) return;

    try {
      setIsLoading(true);

      const response = await setNewPassword({
        userId: sessionUser?.system_user_id ?? undefined,
        newPassword,
        oldPassword,
        confirmPassword,
      });

      if (response.status === 200) {
        try {
          await fetchSession();
        } catch (sessionError) {
          console.error("Failed to load session after setting password:", sessionError);
        }

        const planIdRaw = localStorage.getItem("selectedPlanId");
        const setTrialRaw = localStorage.getItem("selectedPlanTrial");
        const paymentMode = localStorage.getItem("paymentMode");

        const planId = planIdRaw ? Number(planIdRaw) : null;
        const setTrial = setTrialRaw === "true";

        // Redirection logic
        if (setTrial) {
          // Trial → first sign-in of a new organisation
          window.location.href = getLandingRoute();
        } else if (planId && paymentMode) {
          // Paid plan
          if (paymentMode === "offline") {
            window.location.href = "/sign-in";
          } else {
            window.location.href = `/plan-payment?planId=${planId}`;
          }
        } else {
          // Forced password change on login → navigate directly to application
          window.location.href = getLandingRoute();
        }
        // Keep isLoading true while navigating
        return;
      } else {
        alert(response.message || "Something went wrong.");
        setIsLoading(false);
      }
    } catch (err) {
      alert("Unexpected error. Try again.");
      setIsLoading(false);
    }
  };

  const handleShowTerms = () => setShowTerms(true);
  const handleShowPrivacyPolicy = () => setShowPrivacyPolicy(true);
  const handleBackToLoginFromTerms = () => setShowTerms(false);
  const handleBackToLoginFromPrivacy = () => setShowPrivacyPolicy(false);

  if (linkValid === false) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/50 px-4">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-destructive mb-2">Link Invalid</h2>
          <p className="text-main">{validationMessage}</p>
        </div>
      </div>
    );
  }

  if (linkValid === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/50 px-4">
        <p className="text-sm text-main">Validating reset link...</p>
      </div>
    );
  }

  if (showTerms) {
    return <TermsAndConditionsPage onBack={handleBackToLoginFromTerms} />;
  }

  if (showPrivacyPolicy) {
    return <PrivacyPolicyPage onBack={handleBackToLoginFromPrivacy} />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/50 px-4">
      <div className="w-full max-w-md mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <Logo size="xl" />
          </div>
          <p className="text-main">Sign in to your account to continue</p>
        </div>

        <Card>
          <CardHeader className="space-y-1">
            <CardTitle className="text-center">Welcome back</CardTitle>
            <CardDescription className="text-center">
              Enter your credentials to access your account
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="oldPassword">Old Password</Label>
                <div className="relative">
                  <Input
                    id="oldPassword"
                    type={showOldPassword ? "text" : "password"}
                    placeholder="Enter your current password"
                    value={oldPassword}
                    onChange={(e) => {
                      setOldPassword(e.target.value);
                      setErrors({ ...errors, oldPassword: "" });
                    }}
                    disabled={isLoading}
                    className={`h-9 border border-border pr-10 focus:border-primary focus:ring-1 focus:ring-primary [&::-ms-reveal]:hidden [&::-ms-clear]:hidden ${errors.oldPassword
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                      : ""
                      }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowOldPassword(!showOldPassword)}
                    disabled={isLoading}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showOldPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {errors.oldPassword && (
                  <p className="text-sm text-red-600">{errors.oldPassword}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="newPassword" className="text-sm font-semibold">
                  New Password *
                </Label>
                <div className="relative">
                  <Input
                    id="newPassword"
                    type={showNewPassword ? "text" : "password"}
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => {
                      setNewPasswordValue(e.target.value);
                      setErrors({ ...errors, newPassword: "" });
                    }}
                    disabled={isLoading}
                    className={`h-9 border border-border pr-10 focus:border-primary focus:ring-1 focus:ring-primary [&::-ms-reveal]:hidden [&::-ms-clear]:hidden ${errors.newPassword
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                      : ""
                      }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    disabled={isLoading}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showNewPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {errors.newPassword && (
                  <p className="text-sm text-red-600">{errors.newPassword}</p>
                )}
                <div className="text-xs text-gray-600 space-y-1">
                  <p>Password must:</p>
                  <ul className="list-disc list-inside pl-2 space-y-1">
                    <li
                      className={newPassword.length >= 8 ? "text-green-600" : ""}
                    >
                      Be at least 8 characters long
                    </li>
                    <li
                      className={
                        /(?=.*[a-z])/.test(newPassword) ? "text-green-600" : ""
                      }
                    >
                      Contain a lowercase letter
                    </li>
                    <li
                      className={
                        /(?=.*[A-Z])/.test(newPassword) ? "text-green-600" : ""
                      }
                    >
                      Contain an uppercase letter
                    </li>
                    <li
                      className={
                        /(?=.*\d)/.test(newPassword) ? "text-green-600" : ""
                      }
                    >
                      Contain a number
                    </li>
                  </ul>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-sm font-semibold">
                  Confirm New Password *
                </Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Re-enter new password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setErrors({ ...errors, confirmPassword: "" });
                    }}
                    disabled={isLoading}
                    className={`h-9 border border-border pr-10 focus:border-primary focus:ring-1 focus:ring-primary [&::-ms-reveal]:hidden [&::-ms-clear]:hidden ${errors.confirmPassword
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                      : ""
                      }`}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    disabled={isLoading}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-sm text-red-600">{errors.confirmPassword}</p>
                )}
                {confirmPassword && newPassword === confirmPassword && (
                  <div className="flex items-center gap-1 text-green-600">
                    <CheckCircle className="h-4 w-4" />
                    <span className="text-sm">Passwords match</span>
                  </div>
                )}
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Processing...
                  </span>
                ) : (
                  "Change Password"
                )}
              </Button>
            </form>

          </CardContent>
        </Card>

        <div className="mt-8 text-center text-xs text-main">
          <p>© 2026 Norbik HRMS. All rights reserved.</p>
          <p className="mt-1">
            By signing in, you agree to our{" "}
            <button className="text-primary hover:underline" onClick={handleShowTerms}>
              Terms of Service
            </button>{" "}
            and{" "}
            <button className="text-primary hover:underline" onClick={handleShowPrivacyPolicy}>
              Privacy Policy
            </button>
          </p>
        </div>
      </div>
    </div>
  );

}

export default function SetNewPassword() {

  return (
    <>
      <Suspense>
        <SetNewPasswordContent />
      </Suspense>

    </>

  )
}