"use client"

import { Button } from '@/app/(common)/(components)/(models)/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/(common)/(components)/(models)/card';
import { Input } from '@/app/(common)/(components)/(models)/input';
import { Label } from '@/app/(common)/(components)/(models)/label';
import { Logo } from "@/app/(common)/(components)/Logo";
import { PrivacyPolicyPage } from '@/app/(common)/(components)/(models)/legal/PrivacyPolicyPage';
import { TermsAndConditionsPage } from '@/app/(common)/(components)/(models)/legal/TermsAndConditionsPage';
import { CheckCircle, Eye, EyeOff } from 'lucide-react';
import { Suspense, useEffect, useState } from 'react';

import { useSearchParams } from "next/navigation";
import { resetPassword } from '../../api/forgotPasswordApi';
import { validateResetLink } from '@/services/passwordApi';
import ActiveSessionGate from '../../components/ActiveSessionGate';
import { RequiredMark } from "@/app/(common)/(components)/(models)/inputs";




function SetForgotPasswordContent() {
  // Links carry a signed, single-use `token`. Old links with a bare `userId`
  // are refused by the backend (that was an account-takeover hole).
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const legacyUserId = searchParams.get("userId");

  const [linkState, setLinkState] = useState<"checking" | "valid" | "invalid">("checking");
  const [linkEmail, setLinkEmail] = useState<string | null>(null);
  const [resetDone, setResetDone] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!token) {
      setValidationMessage(
        legacyUserId
          ? "This link is no longer valid. Please ask for a new password link."
          : "The password link is missing or incomplete.",
      );
      setLinkState("invalid");
      return;
    }
    validateResetLink(token).then((res) => {
      if (cancelled) return;
      if (res.valid) {
        setLinkEmail(res.email ?? null);
        setLinkState("valid");
      } else {
        setValidationMessage(res.message || "This link is invalid or has expired.");
        setLinkState("invalid");
      }
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const [newPassword, setNewPasswordValue] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errors, setErrors] = useState<{
    newPassword?: string;
    confirmPassword?: string;
  }>({});

  const [isLoading, setIsLoading] = useState(false);


  const [showTerms, setShowTerms] = useState(false);
  const [showPrivacyPolicy, setShowPrivacyPolicy] = useState(false);
  const [validationMessage, setValidationMessage] = useState<string | null>(null);


  const validatePasswords = () => {
    const newErrors: typeof errors = {};

    if (!newPassword)
      newErrors.newPassword = "New password is required";
    else if (newPassword.length < 8)
      newErrors.newPassword = "Password must be at least 8 characters";
    else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(newPassword))
      newErrors.newPassword =
        "Password must contain uppercase, lowercase and number";

    if (!confirmPassword)
      newErrors.confirmPassword = "Please confirm your password";
    else if (confirmPassword !== newPassword)
      newErrors.confirmPassword = "Passwords do not match";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };



  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const isValid = validatePasswords();
    if (!isValid) return; // 🔥 BLOCK SUBMIT

    try {
      setIsLoading(true);
      const response = await resetPassword(newPassword, String(token || ""));

      if (response?.status === 200) {
        // No automatic sign-in: the account's sessions were all ended and the
        // user signs in fresh with the new password.
        setResetDone(true);
      } else {
        setErrors((prev) => ({
          ...prev,
          newPassword: response?.message || "Failed to reset password.",
        }));
      }
    } catch (err: any) {
      const errorMessage =
        typeof err === "string"
          ? err
          : err?.response?.data?.message ||
          err?.message ||
          "Failed to reset password. Please try again.";
      setErrors((prev) => ({
        ...prev,
        newPassword: errorMessage,
      }));
    } finally {
      setIsLoading(false);
    }
  };
  const isPasswordStrong =
    newPassword.length >= 8 &&
    /(?=.*[a-z])/.test(newPassword) &&
    /(?=.*[A-Z])/.test(newPassword) &&
    /(?=.*\d)/.test(newPassword);

  const isFormValid =
    isPasswordStrong &&
    confirmPassword === newPassword &&
    confirmPassword.length > 0;

  const handleShowTerms = () => setShowTerms(true);
  const handleShowPrivacyPolicy = () => setShowPrivacyPolicy(true);
  const handleBackToLoginFromTerms = () => setShowTerms(false);
  const handleBackToLoginFromPrivacy = () => setShowPrivacyPolicy(false);



  if (showTerms) {
    return <TermsAndConditionsPage onBack={handleBackToLoginFromTerms} />;
  }

  if (showPrivacyPolicy) {
    return <PrivacyPolicyPage onBack={handleBackToLoginFromPrivacy} />;
  }

  const goToSignIn = () => {
    const q = linkEmail ? `?email=${encodeURIComponent(linkEmail)}` : "";
    window.location.replace(`/sign-in${q}`);
  };

  if (linkState === "checking") {
    return (
      <div className="min-h-screen flex items-center justify-center text-main">
        Checking link...
      </div>
    );
  }

  if (linkState === "invalid" || resetDone) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/50 px-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <Logo size="2xl" />
            </div>
          </div>
          <Card data-testid={resetDone ? "reset-success" : "reset-link-invalid"}>
            <CardHeader className="space-y-1">
              <CardTitle className="text-center">
                {resetDone ? "Password updated" : "Link not valid"}
              </CardTitle>
              <CardDescription className="text-center">
                {resetDone
                  ? "Your password has been set. Sign in with your new password."
                  : validationMessage}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button className="w-full" onClick={goToSignIn}>
                Proceed to login
              </Button>
              {!resetDone && (
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => window.location.replace("/forgot-password")}
                >
                  Request a new link
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <ActiveSessionGate targetEmail={linkEmail} purpose="setting this password">
      <div className="min-h-screen flex items-center justify-center bg-muted/50 px-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <Logo size="2xl" />
            </div>
            <p className="text-main">Reset your password to continue</p>
            {linkEmail && (
              <p className="text-sm text-main mt-1" data-testid="reset-link-email">
                Account: <strong>{linkEmail}</strong>
              </p>
            )}
          </div>

          <Card>
            <CardHeader className="space-y-1">
              <CardTitle className="text-center">Reset Password</CardTitle>
              <CardDescription className="text-center">
                Enter your new password to regain access
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">

                {/* NEW PASSWORD */}
                <div className="space-y-2">
                  <Label htmlFor="newPassword">New Password</Label>

                  <div className="relative">
                    <Input
                      id="newPassword"
                      type={showNewPassword ? "text" : "password"}
                      placeholder="Enter your new password"
                      value={newPassword}
                      onChange={(e) => {
                        setNewPasswordValue(e.target.value);
                        setErrors({ ...errors, newPassword: "" });
                      }}
                      className={`border border-border pr-10 ${errors.newPassword ? "border-red-500" : ""
                        }`}
                    />

                    {/* 👁 Eye button */}
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                    >
                      {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>




                  {errors.newPassword && (
                    <p className="text-sm text-red-600">{errors.newPassword}</p>
                  )}

                  <div className="text-xs text-gray-600 space-y-1">
                    <p>Password must:</p>
                    <ul className="list-disc list-inside">
                      <li className={newPassword.length >= 8 ? "text-green-600" : ""}>
                        Be at least 8 characters
                      </li>
                      <li className={/(?=.*[a-z])/.test(newPassword) ? "text-green-600" : ""}>
                        Contain a lowercase letter
                      </li>
                      <li className={/(?=.*[A-Z])/.test(newPassword) ? "text-green-600" : ""}>
                        Contain an uppercase letter
                      </li>
                      <li className={/(?=.*\d)/.test(newPassword) ? "text-green-600" : ""}>
                        Contain a number
                      </li>
                    </ul>
                  </div>
                </div>

                {/* CONFIRM PASSWORD */}
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm New Password <RequiredMark /></Label>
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
                      className={`border border-border pr-10 ${errors.confirmPassword ? "border-red-500" : ""
                        }`}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                    >
                      {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>

                  {errors.confirmPassword && (
                    <p className="text-sm text-red-600">{errors.confirmPassword}</p>
                  )}

                  {confirmPassword && confirmPassword === newPassword && (
                    <div className="flex items-center gap-1 text-green-600 text-sm">
                      <CheckCircle size={16} />
                      Passwords match
                    </div>
                  )}
                </div>

                <Button
                  type="submit"
                  className="w-full disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={isLoading || !isFormValid}
                >

                  {isLoading ? "Processing..." : "Reset Password"}
                </Button>
              </form>
            </CardContent>
          </Card>


          <div className="mt-8 text-center text-xs text-main">
            <p>© 2026 Norbik HRMS. All rights reserved.</p>
            <p className="mt-1">
              By resetting password, you agree to our{" "}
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
    </ActiveSessionGate>
  );
}





export default function SetForgotPassword() {

  return (
    <>
      <Suspense>
        <SetForgotPasswordContent />
      </Suspense>

    </>

  )
}